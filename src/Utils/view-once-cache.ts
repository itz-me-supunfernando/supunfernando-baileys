import { downloadMediaMessage, normalizeMessageContent } from './messages.js'

const MEDIA_FIELDS = ['imageMessage', 'videoMessage', 'audioMessage', 'documentMessage'] as const

/** True when the message content is wrapped as view-once (any nesting depth). */
export const isViewOnceMessage = (message: any): boolean => {
	let content = message?.message
	for (let depth = 0; depth < 5 && content; depth++) {
		if (content.viewOnceMessage || content.viewOnceMessageV2 || content.viewOnceMessageV2Extension) {
			return true
		}
		const wrapper = content.ephemeralMessage || content.documentWithCaptionMessage
		content = wrapper?.message
	}
	return false
}

const innerMedia = (message: any) => {
	const content = normalizeMessageContent(message?.message)
	if (!content) {
		return undefined
	}
	for (const field of MEDIA_FIELDS) {
		const media = (content as any)[field]
		if (media && (media.url || media.directPath)) {
			return { field, media }
		}
	}
	return undefined
}

export interface ViewOnceCacheOptions {
	ttlMs?: number
	maxEntries?: number
	maxBytes?: number
	maxEntryBytes?: number
}

export interface ViewOnceCacheEntry {
	key: any
	mediaType: string
	mimetype?: string
	caption?: string
	buffer: Buffer
	capturedAt: number
}

/**
 * Arrival-time view-once capture. Quoted copies of view-once messages arrive
 * with their media key stripped, so the media has to be downloaded when the
 * original first arrives — that is what this cache does, bounded by TTL,
 * entry count and total bytes, with a periodic sweep.
 */
export class ViewOnceCache {
	private entries = new Map<string, ViewOnceCacheEntry>()
	private totalBytes = 0
	private source: any
	private handler: ((update: { messages: any[] }) => void) | undefined
	private sweepTimer: ReturnType<typeof setInterval> | undefined

	constructor(
		private options: Required<ViewOnceCacheOptions>,
		private download: (msg: any) => Promise<Buffer>,
		private logger?: any
	) {}

	static withDefaults(options: ViewOnceCacheOptions = {}): Required<ViewOnceCacheOptions> {
		return {
			ttlMs: options.ttlMs ?? 5 * 60_000,
			maxEntries: options.maxEntries ?? 20,
			maxBytes: options.maxBytes ?? 48 * 1024 * 1024,
			maxEntryBytes: options.maxEntryBytes ?? 24 * 1024 * 1024
		}
	}

	attach(source: any) {
		this.detach()
		this.source = source
		this.handler = (update: { messages: any[] }) => {
			for (const message of update.messages || []) {
				void this.capture(message)
			}
		}
		source.on('messages.upsert', this.handler)
		this.sweepTimer = setInterval(() => this.sweep(), 60_000)
		this.sweepTimer.unref?.()
	}

	detach() {
		if (this.source && this.handler) {
			this.source.off?.('messages.upsert', this.handler)
		}
		if (this.sweepTimer) {
			clearInterval(this.sweepTimer)
			this.sweepTimer = undefined
		}
		this.source = undefined
		this.handler = undefined
	}

	async capture(message: any): Promise<ViewOnceCacheEntry | undefined> {
		const id = message?.key?.id
		if (!id || this.entries.has(id) || !isViewOnceMessage(message)) {
			return undefined
		}
		const found = innerMedia(message)
		if (!found) {
			return undefined
		}
		let buffer: Buffer
		try {
			buffer = await this.download(message)
		} catch (err) {
			this.logger?.debug?.({ err, msgId: id }, 'view-once capture download failed')
			return undefined
		}
		if (buffer.length > this.options.maxEntryBytes) {
			return undefined
		}
		const entry: ViewOnceCacheEntry = {
			key: message.key,
			mediaType: found.field.replace('Message', ''),
			mimetype: typeof found.media.mimetype === 'string' ? found.media.mimetype : undefined,
			caption: typeof found.media.caption === 'string' ? found.media.caption : undefined,
			buffer,
			capturedAt: Date.now()
		}
		this.entries.set(id, entry)
		this.totalBytes += buffer.length
		this.enforceBounds()
		return entry
	}

	get(messageId: string): ViewOnceCacheEntry | undefined {
		this.sweep()
		return this.entries.get(messageId)
	}

	get size(): number {
		return this.entries.size
	}

	get bytes(): number {
		return this.totalBytes
	}

	clear() {
		this.entries.clear()
		this.totalBytes = 0
	}

	sweep(now = Date.now()) {
		const cutoff = now - this.options.ttlMs
		for (const [id, entry] of this.entries) {
			if (entry.capturedAt <= cutoff) {
				this.entries.delete(id)
				this.totalBytes -= entry.buffer.length
			}
		}
	}

	private enforceBounds() {
		while (
			this.entries.size > this.options.maxEntries ||
			this.totalBytes > this.options.maxBytes
		) {
			const oldest = this.entries.keys().next().value
			if (oldest === undefined) {
				break
			}
			const entry = this.entries.get(oldest)
			this.entries.delete(oldest)
			if (entry) {
				this.totalBytes -= entry.buffer.length
			}
		}
	}
}

export const attachViewOnceCache = (sock: any, options: ViewOnceCacheOptions = {}, logger?: any) => {
	const cache = new ViewOnceCache(
		ViewOnceCache.withDefaults(options),
		(msg) => downloadMediaMessage(msg, 'buffer', {}, { logger, reuploadRequest: sock.updateMediaMessage }) as Promise<Buffer>,
		logger
	)
	cache.attach(sock.ev)
	return cache
}
