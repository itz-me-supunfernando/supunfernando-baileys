/* supunfernando-baileys — Maintained by Mr. Supun Fernando (https://supunofc.site). */
import { DEFAULT_CONNECTION_CONFIG } from '../Defaults/index.js'
import { Boom } from '../Foundation/boom.js'
import { proto } from '../../WAProto/index.js'
import { DisconnectReason, type UserFacingSocketConfig } from '../Types/index.js'
import { makeEventBuffer } from '../Utils/event-buffer.js'
import { bindOnConnected, bindWaitForConnectionUpdate, getLiveWaWebVersion } from '../Utils/generics.js'
import { getContentType, normalizeMessageContent } from '../Utils/messages.js'
import { prepareModernMessageContent } from '../Utils/modern-messages.js'
import { makeNewsletterStatusFetcher, makeNewsletterStatusUpdatesFetcher, makeNewsletterStatusReactionSender, makeNewsletterStatusRevokeSender, makeNewsletterStatusSender } from '../Utils/newsletter-status.js'
import { bindVoiceRecognition } from '../Utils/voice-recognition.js'
import { setupConnectBanner } from '../Utils/connect-banner.js'
import { makeCommunitiesSocket } from './communities.js'
import { makePrivateRelay } from './spr.js'
import { makeWWeb } from './wweb.js'
import { makeGroupTheme } from './group-theme.js'
import { makeNewsletterTheme } from './newsletter-theme.js'
import { attachChatTheme } from './chat-theme.js'
import { makePollQuizExtras } from '../Utils/poll-quiz-extras.js'
import { resolveAutoAndroidBrowser } from '../Utils/auto-android-identity.js'
import { isStatusMessage } from '../Utils/status-helpers.js'
import { createAutoStatusHandler, markStatusSeen, reactToStatus as reactToStatusV2 } from '../Utils/status.js'
import { sendStickerAudio } from '../Utils/sticker-audio.js'
import { analyzeMessageForScam, attachScamAlert } from '../Utils/scam-alert.js'
import { buildCalendarInvite, createScheduledCall } from '../Utils/calendar-call.js'
import { sendVipDock } from '../Utils/vip-dock.js'
import { isStickerAutoReactTarget } from '../Utils/sticker-reaction.js'
import { attachViewOnceCache } from '../Utils/view-once-cache.js'
import { attachGroupAdminLabel } from '../Utils/group-admin-label.js'
import { attachChatLists } from '../Utils/chat-lists.js'
import { attachBusinessAiAgent } from '../Utils/business-ai-agent.js'
import { sendMetaAiResponse, sendBotFeedback, parseBotFeedback } from '../MessageBuilder/metaai.js'
import { wrapSocket } from '../Foundation/antiban.js'
import { createCommandEngine } from '../Foundation/command-engine.js'
import { applyPerformanceMode } from '../Foundation/performance.js'
import Voip, { VoipClient } from '../VoIP/index.js'

const NON_RECONNECTABLE_CODES = new Set<number | undefined>([
	DisconnectReason.loggedOut,
	DisconnectReason.forbidden,
	DisconnectReason.connectionReplaced,
	DisconnectReason.badSession,
	DisconnectReason.multideviceMismatch
])
const getDisconnectStatusCode = (error: any) => error?.output?.statusCode ?? error?.statusCode
const defaultShouldReconnect = ({ error }: { error: any }) => !NON_RECONNECTABLE_CODES.has(getDisconnectStatusCode(error))

const VIEW_ONCE_WRAPPERS = ['viewOnceMessage', 'viewOnceMessageV2', 'viewOnceMessageV2Extension']
const MESSAGE_WRAPPERS = ['ephemeralMessage', 'documentWithCaptionMessage', 'editedMessage', 'associatedChildMessage']
const VIEW_ONCE_MEDIA_TYPES = ['imageMessage', 'videoMessage', 'audioMessage', 'documentMessage']

const getViewOnceMediaType = (message: any) => {
	let content = message
	for (let depth = 0; depth < 10 && content && typeof content === 'object'; depth++) {
		for (const wrapper of VIEW_ONCE_WRAPPERS) {
			if (content[wrapper]?.message) {
				return getContentType(normalizeMessageContent(content[wrapper].message)) || 'unknown'
			}
		}
		const nestedWrapper = MESSAGE_WRAPPERS.find(wrapper => content[wrapper]?.message)
		if (nestedWrapper) {
			content = content[nestedWrapper].message
			continue
		}
		return VIEW_ONCE_MEDIA_TYPES.find(type => content[type]?.viewOnce === true)
	}
}

const bindOnViewOnceMessage = (ev: any, logger: any) => (handler: (metadata: any) => void) => {
	if (typeof handler !== 'function') {
		throw new TypeError('onViewOnceMessage requires a callback')
	}
	const listener = ({ messages = [] }: { messages?: any[] } = {}) => {
		for (const message of messages) {
			if (message?.key?.fromMe) continue
			const mediaType = getViewOnceMediaType(message?.message)
			if (!mediaType) continue
			const metadata = {
				chatJid: message.key?.remoteJid,
				participant: message.key?.participant,
				messageId: message.key?.id,
				timestamp: message.messageTimestamp,
				mediaType
			}
			try {
				Promise.resolve(handler(metadata)).catch(err => {
					logger?.error?.({ err }, 'view-once callback failed')
				})
			} catch (err) {
				logger?.error?.({ err }, 'view-once callback failed')
			}
		}
	}
	ev.on('messages.upsert', listener)
	return () => ev.off('messages.upsert', listener)
}

const isPairingPending = (config: any) => {
	const creds = config.auth?.creds
	if (!creds?.pairingCode) return false
	return !(creds.me?.id && (creds.registered || creds.account))
}

// export the last socket layer
const attachSupunEnhancements = (sock: any, newConfig: any, config: any = {}) => {
	if (!sock.getConnectionHealth) {
		sock.getConnectionHealth = () => ({ state: sock.ws?.isOpen ? 'open' : 'connecting' })
	}
	if (!('connectionState' in sock)) {
		Object.defineProperty(sock, 'connectionState', {
			get: () => sock.getConnectionHealth().state,
			enumerable: true,
			configurable: true
		})
	}
	if (!('isConnected' in sock)) {
		Object.defineProperty(sock, 'isConnected', {
			get: () => sock.getConnectionHealth().state === 'open',
			enumerable: true,
			configurable: true
		})
	}
	setupConnectBanner(sock, newConfig)
	sock.groupTheme = makeGroupTheme(sock)
	sock.newsletterTheme = makeNewsletterTheme(sock)
	const chatThemeHelpers = attachChatTheme(sock)
	sock.setChatWallpaperFromImage = chatThemeHelpers.setChatWallpaperFromImage
	bindVoiceRecognition(sock, newConfig)
	const baseSendMessage = sock.sendMessage.bind(sock)
	sock.sendMessage = (jid: string, content: any, options: any = {}) => baseSendMessage(jid, prepareModernMessageContent(content), options)
	const pollQuizExtras = makePollQuizExtras(sock, newConfig)
	Object.assign(sock, pollQuizExtras)
	makePrivateRelay(sock, newConfig)
	makeWWeb(sock, newConfig)
	sock.sendNewsletterStatus = makeNewsletterStatusSender(sock, newConfig)
	sock.sendNewsletterStatusReaction = makeNewsletterStatusReactionSender(sock)
	sock.revokeNewsletterStatus = makeNewsletterStatusRevokeSender(sock)
	sock.getNewsletterStatuses = makeNewsletterStatusFetcher(sock)
	sock.getNewsletterStatusUpdates = makeNewsletterStatusUpdatesFetcher(sock)
	sock.newsletterSendStatus = sock.sendNewsletterStatus
	sock.newsletterReactStatus = sock.sendNewsletterStatusReaction
	sock.newsletterRevokeStatus = sock.revokeNewsletterStatus
	sock.newsletterFetchStatus = sock.getNewsletterStatuses
	sock.newsletterFetchStatusUpdates = sock.getNewsletterStatusUpdates
	sock.newsletter = {
		...(sock.newsletter || {}),
		sendStatus: async (inputOrJid: any, content?: any, options: any = {}) => {
			if (typeof inputOrJid === 'object' && inputOrJid !== null && !content) {
				const { jid, content: c, ...opts } = inputOrJid
				return sock.sendNewsletterStatus(jid, c, opts)
			}
			return sock.sendNewsletterStatus(inputOrJid, content, options)
		},
		reactToStatus: async (inputOrJid: any, parentServerId?: any, reaction?: any, options: any = {}) => {
			if (typeof inputOrJid === 'object' && inputOrJid !== null && !parentServerId) {
				const { jid, parentServerId: p, reaction: r, ...opts } = inputOrJid
				return sock.sendNewsletterStatusReaction(jid, p, r, opts)
			}
			return sock.sendNewsletterStatusReaction(inputOrJid, parentServerId, reaction, options)
		},
		revokeStatus: async (inputOrJid: any, statusId?: any, options: any = {}) => {
			if (typeof inputOrJid === 'object' && inputOrJid !== null && !statusId) {
				const { jid, statusId: s, ...opts } = inputOrJid
				return sock.revokeNewsletterStatus(jid, s, opts)
			}
			return sock.revokeNewsletterStatus(inputOrJid, statusId, options)
		},
		fetchStatuses: async (inputOrJid: any, options: any = {}) => {
			if (typeof inputOrJid === 'object' && inputOrJid !== null && !options) {
				const { jid, ...opts } = inputOrJid
				return sock.getNewsletterStatuses(jid, opts)
			}
			return sock.getNewsletterStatuses(inputOrJid, options)
		},
		fetchStatusUpdates: async (inputOrJid: any, options: any = {}) => {
			if (typeof inputOrJid === 'object' && inputOrJid !== null && !options) {
				const { jid, ...opts } = inputOrJid
				return sock.getNewsletterStatusUpdates(jid, opts)
			}
			return sock.getNewsletterStatusUpdates(inputOrJid, options)
		},
		starMessage: async (jid: string, messageOrIds: any, starred = true, fromMe = false) =>
			sock.newsletterStarMessage(jid, messageOrIds, starred, fromMe),
		unstarMessage: async (jid: string, messageOrIds: any, fromMe = false) =>
			sock.newsletterUnstarMessage(jid, messageOrIds, fromMe)
	}
	sock.onViewOnceMessage = bindOnViewOnceMessage(sock.ev, newConfig.logger)
	let viewOnceCache: any
	if (newConfig.viewOnceCache) {
		viewOnceCache = attachViewOnceCache(sock, newConfig.viewOnceCache === true ? {} : newConfig.viewOnceCache, newConfig.logger)
	}
	sock.viewOnceCache = viewOnceCache
	sock.getViewOnce = (messageId: string) => viewOnceCache?.get(messageId)
	const groupAdminLabelMethods = attachGroupAdminLabel(sock, newConfig)
	const chatListsMethods = attachChatLists(sock)
	const businessAiMethods = attachBusinessAiAgent(sock, newConfig)
	const origSendMessage = sock.sendMessage.bind(sock)
	sock.sendMessage = async (jid: string, content: any, options: any = {}) => {
		if (content && typeof content === 'object') {
			if (content.stickerAudio) return sendStickerAudio(sock, jid, content.stickerAudio)
			if (content.statusReact) {
				const { key, emoji, ...stOpts } = content.statusReact
				return reactToStatusV2(sock, key, emoji, stOpts)
			}
			if (content.viewOnceVoice) {
				const v = content.viewOnceVoice
				const voiceOpts = Buffer.isBuffer(v) || typeof v === 'string' || v?.url ? { audio: v } : v
				return origSendMessage(jid, { ptt: true, viewOnce: true, mimetype: 'audio/ogg; codecs=opus', ...voiceOpts }, options)
			}
			if (content.liveLocation) return sock.sendLiveLocation(jid, content.liveLocation, options)
			if (content.vipDock) return sendVipDock(sock, jid, content.vipDock, options)
		}
		return origSendMessage(jid, content, options)
	}
	sock.sendVipDock = (jid: string, opts: any, relayOpts?: any) => sendVipDock(sock, jid, opts, relayOpts)
	sock.sendMetaAiResponse = (jid: string, text: string, opts?: any) => sendMetaAiResponse(sock, jid, text, opts)
	sock.sendBotFeedback = (jid: string, messageKey: any, kind?: any, text?: string) => sendBotFeedback(sock, jid, messageKey, kind, text)
	sock.parseBotFeedback = parseBotFeedback
	sock.sendLiveLocation = async (jid: string, loc: any = {}, options: any = {}) => {
		const lat = Number(loc.degreesLatitude ?? loc.lat ?? loc.latitude)
		const lng = Number(loc.degreesLongitude ?? loc.lng ?? loc.lon ?? loc.longitude)
		if (!Number.isFinite(lat) || !Number.isFinite(lng)) {
			throw new Boom('sendLiveLocation requires valid degreesLatitude and degreesLongitude', { statusCode: 400 })
		}
		const liveLocationMessage = proto.Message.LiveLocationMessage.create({
			degreesLatitude: lat,
			degreesLongitude: lng,
			accuracyInMeters: loc.accuracyInMeters ?? 10,
			speedInMps: loc.speedInMps ?? 0,
			degreesClockwiseFromMagneticNorth: loc.degreesClockwiseFromMagneticNorth ?? 0,
			caption: loc.caption ?? '',
			sequenceNumber: loc.sequenceNumber ?? 1,
			timeOffset: loc.timeOffset ?? loc.durationSeconds ?? 900,
			...(loc.jpegThumbnail ? { jpegThumbnail: loc.jpegThumbnail } : {}),
			...(loc.contextInfo ? { contextInfo: loc.contextInfo } : {})
		})
		const messageId = await sock.relayMessage(jid, { liveLocationMessage }, {
			...options,
			additionalAttributes: { type: 'media', mediatype: 'livelocation', ...(options?.additionalAttributes || {}) }
		})
		return { key: { remoteJid: jid, fromMe: true, id: messageId }, message: { liveLocationMessage } }
	}
	sock.updateLiveLocation = (jid: string, loc: any = {}, options: any = {}) => sock.sendLiveLocation(jid, {
		...loc,
		sequenceNumber: loc.sequenceNumber ?? Math.floor(Date.now() / 1000)
	}, options)
	sock.setSilenceUnknownCallers = (enabled = true) => sock.updateCallPrivacy(enabled ? 'known' : 'all')
	sock.sendViewOnceVoice = (jid: string, audio: any, opts: any = {}) => origSendMessage(jid, {
		audio,
		ptt: true,
		viewOnce: true,
		mimetype: opts.mimetype || 'audio/ogg; codecs=opus',
		...opts
	}, opts)
	sock.analyzeScam = (msgOrText: any, opts?: any) => analyzeMessageForScam(msgOrText, opts)
	sock.createScheduledCall = (jid: string, opts?: any) => createScheduledCall(sock, jid, opts)
	sock.buildCalendarInvite = buildCalendarInvite
	sock.pinChannel = (jid: string) => sock.pinChat(jid, true)
	sock.unpinChannel = (jid: string) => sock.pinChat(jid, false)
	sock.newsletterPin = (jid: string, serverIds?: any) => (serverIds !== undefined ? sock.newsletterPinMessages(jid, serverIds) : sock.pinChat(jid, true))
	sock.newsletterUnpin = (jid: string, serverIds?: any) => (serverIds !== undefined ? sock.newsletterUnpinMessages(jid, serverIds) : sock.pinChat(jid, false))
	if (newConfig.scamAlert) attachScamAlert(sock, newConfig.scamAlert, newConfig.logger)
	sock.sendStickerAudio = (jid: string, opts: any) => sendStickerAudio(sock, jid, opts)
	sock.markStatusSeen = (keyOrKeys: any) => markStatusSeen(sock, keyOrKeys)
	sock.reactStatus = (keyOrMsg: any, emoji: any, opts?: any) => reactToStatusV2(sock, keyOrMsg, emoji, opts)
	sock.statusReact = (keyOrMsg: any, emoji: any, opts?: any) => reactToStatusV2(sock, keyOrMsg, emoji, opts)
	sock.enableAutoStatus = (opts: any) => createAutoStatusHandler(sock, opts)
	if (newConfig.autoStatus) {
		sock.autoStatusHandler = createAutoStatusHandler(sock, newConfig.autoStatus === true ? { view: true, react: true } : newConfig.autoStatus)
	}
	if (newConfig.statusAutoSeen || newConfig.statusAutoReact) {
		sock.ev.on('messages.upsert', ({ messages }: any) => {
			const statusMessages = messages.filter(isStatusMessage)
			if (!statusMessages.length) return
			if (newConfig.statusAutoSeen) {
				sock.readStatus(statusMessages.map((msg: any) => msg.key)).catch((err: any) => {
					newConfig.logger?.debug?.({ err }, 'status auto-seen failed')
				})
			}
			if (newConfig.statusAutoReact) {
				for (const msg of statusMessages) {
					sock.reactToStatus(msg.key, newConfig.statusAutoReact).catch((err: any) => {
						newConfig.logger?.debug?.({ err }, 'status auto-react failed')
					})
				}
			}
		})
	}
	if (newConfig.stickerAutoReact) {
		const stickers = newConfig.stickerReactions ?? []
		if (!stickers.length) {
			newConfig.logger?.warn?.('stickerAutoReact is on but stickerReactions is empty — nothing to react with')
		} else {
			const lastAutoReactAt = new Map<string, number>()
			let stickerIndex = 0
			sock.ev.on('messages.upsert', ({ messages }: any) => {
				for (const msg of messages) {
					if (!isStickerAutoReactTarget(msg)) continue
					const chat = msg.key.remoteJid
					const now = Date.now()
					if (now - (lastAutoReactAt.get(chat) ?? 0) < 800) continue
					lastAutoReactAt.set(chat, now)
					const sticker = stickers[stickerIndex++ % stickers.length]
					sock.reactWithSticker(msg.key, sticker).catch((err: any) => {
						newConfig.logger?.debug?.({ err }, 'sticker auto-react failed')
					})
				}
			})
		}
	}

	let voipClient: VoipClient | null = null
	const getVoipClient = async () => {
		if (!voipClient) {
			voipClient = new VoipClient({ existingSocket: sock, socket: sock })
			await voipClient.connect()
		}
		return voipClient
	}

	let voipInstance: Voip | null = null
	const getVoip = () => {
		if (!voipInstance) {
			voipInstance = new Voip(sock)
		}
		return voipInstance
	}

	const callFn: any = async (phoneNumber: string, opts?: any) => {
		const client = await getVoipClient()
		return client.call(phoneNumber, opts)
	}

	callFn.voice = async (phoneNumber: string, opts?: any) => {
		const client = await getVoipClient()
		return client.call(phoneNumber, { ...opts, video: false, isVideo: false })
	}

	callFn.video = async (phoneNumber: string, opts?: any) => {
		const client = await getVoipClient()
		return client.call(phoneNumber, { ...opts, video: true, isVideo: true })
	}

	callFn.client = getVoipClient

	;(sock as any).call = callFn
	Object.defineProperty(sock, 'voip', {
		get: getVoip,
		enumerable: true,
		configurable: true
	})

	let autoCallController: any = null
	sock.enableAutoCallAnswer = async (opts: any = {}) => {
		const cfg = typeof opts === 'object' && opts !== null ? opts : {}
		if (!autoCallController) {
			autoCallController = getVoip().createController({ autoCall: true, mode: 'both', ...cfg })
		} else {
			autoCallController.configure({ autoCall: true, ...cfg })
		}
		await autoCallController.start()
		sock.autoCallController = autoCallController
		return autoCallController
	}
	sock.disableAutoCallAnswer = () => {
		if (autoCallController) {
			autoCallController.configure({ autoCall: false })
			autoCallController.stop()
		}
		return true
	}
	if (newConfig.autoCallAnswer) {
		const autoOpts = newConfig.autoCallAnswer === true ? { autoCall: true, mode: 'both' } : { autoCall: true, ...newConfig.autoCallAnswer }
		sock.ev.on('connection.update', ({ connection }: any) => {
			if (connection === 'open') {
				sock.enableAutoCallAnswer(autoOpts).catch((err: any) => {
					newConfig.logger?.debug?.({ err }, 'autoCallAnswer startup failed')
				})
			}
		})
	}

	let finalSock: any = sock
	if (config.antiban !== false) {
		const antibanConfig = typeof config.antiban === 'object' ? config.antiban : undefined
		const wrapped = wrapSocket(sock as any, antibanConfig) as any
		Object.assign(wrapped, pollQuizExtras, groupAdminLabelMethods, chatListsMethods, businessAiMethods)
		wrapped.call = callFn
		wrapped.newsletterTheme = sock.newsletterTheme
		wrapped.sendChannelStatus = (sock as any).sendChannelStatus
		wrapped.setChatWallpaperFromImage = sock.setChatWallpaperFromImage
		wrapped.sendStickerAudio = sock.sendStickerAudio
		wrapped.markStatusSeen = sock.markStatusSeen
		wrapped.reactStatus = sock.reactStatus
		wrapped.statusReact = sock.statusReact
		wrapped.enableAutoStatus = sock.enableAutoStatus
		wrapped.sendViewOnceVoice = sock.sendViewOnceVoice
		wrapped.analyzeScam = sock.analyzeScam
		wrapped.createScheduledCall = sock.createScheduledCall
		wrapped.scheduleMessage = (sock as any).scheduleMessage
		wrapped.unscheduleMessage = (sock as any).unscheduleMessage
		wrapped.buildCalendarInvite = sock.buildCalendarInvite
		wrapped.pinChannel = sock.pinChannel
		wrapped.unpinChannel = sock.unpinChannel
		wrapped.newsletterPin = sock.newsletterPin
		wrapped.newsletterUnpin = sock.newsletterUnpin
		wrapped.sendLiveLocation = sock.sendLiveLocation
		wrapped.updateLiveLocation = sock.updateLiveLocation
		wrapped.setSilenceUnknownCallers = sock.setSilenceUnknownCallers
		wrapped.sendVipDock = sock.sendVipDock
		wrapped.sendMetaAiResponse = sock.sendMetaAiResponse
		wrapped.sendBotFeedback = sock.sendBotFeedback
		wrapped.parseBotFeedback = sock.parseBotFeedback
		wrapped.enableAutoCallAnswer = sock.enableAutoCallAnswer
		wrapped.disableAutoCallAnswer = sock.disableAutoCallAnswer
		if (sock.autoStatusHandler) wrapped.autoStatusHandler = sock.autoStatusHandler
		Object.defineProperty(wrapped, 'voip', {
			get: getVoip,
			enumerable: true,
			configurable: true
		})
		finalSock = wrapped
	}

	let cmdEngine: any = null
	const getEngine = () => {
		if (!cmdEngine) {
			cmdEngine = createCommandEngine({
				cooldownCacheMax: newConfig._perfDefaults?.cooldownCacheMax,
				lazySweep: !!newConfig._perfDefaults?.lazySweep,
				...(newConfig.commandEngineOptions || {})
			})
			cmdEngine.attach(finalSock)
		}
		return cmdEngine
	}

	finalSock.useCommandEngine = (engine?: any) => {
		if (!engine) return getEngine()
		cmdEngine = engine
		engine.attach(finalSock)
		return finalSock
	}
	finalSock.cmd = (name: string, spec: any) => {
		getEngine().cmd(name, spec)
		return finalSock
	}
	finalSock.command = (name: string) => getEngine().command(name)
	finalSock.commands = (table: any, sharedMeta?: any) => {
		getEngine().commands(table, sharedMeta)
		return finalSock
	}
	finalSock.cases = (table: any, sharedMeta?: any) => {
		getEngine().cases(table, sharedMeta)
		return finalSock
	}
	finalSock.match = (pattern: any, spec: any) => {
		getEngine().match(pattern, spec)
		return finalSock
	}
	finalSock.onCommand = (fn: any) => {
		getEngine().onCommand(fn)
		return finalSock
	}
	finalSock.registerType = (name: string, adapter: any) => {
		getEngine().registerType(name, adapter)
		return finalSock
	}
	finalSock.createType = (name: string, adapter: any) => getEngine().createType(name, adapter)
	finalSock.extendContext = (ext: any) => {
		getEngine().extendContext(ext)
		return finalSock
	}
	finalSock.setCommandTheme = (theme: any) => {
		getEngine().setTheme(theme)
		return finalSock
	}
	finalSock.loadPlugins = (dir: string, opts?: any) => getEngine().loadPlugins(dir, opts)
	finalSock.reloadCommands = () => getEngine().reloadPlugins()

	return finalSock
}

export const makeReconnectableSocket = (config: any) => {
	const logger = config.logger
	const createSocket = config.socketFactory || ((cfg: any) => attachSupunEnhancements(makeCommunitiesSocket(cfg), cfg, cfg))
	const publicEv: any = makeEventBuffer(logger)
	let currentSocket: any
	let reconnectTimer: any
	let stopped = false
	let suppressReconnect = false
	let reconnectAttempts = 0

	const getConnectionState = () => {
		if (stopped) return 'close'
		if (reconnectTimer) return 'connecting'
		return currentSocket?.connectionState ?? 'connecting'
	}
	const isConnected = () => getConnectionState() === 'open'
	const waitForConnection = async (timeoutMs = config.defaultQueryTimeoutMs) => {
		const state = getConnectionState()
		if (state === 'open') return
		if (state === 'close') throw new Boom('Connection Closed', { statusCode: DisconnectReason.connectionClosed })
		await bindWaitForConnectionUpdate(publicEv)(async update => update.connection === 'open', timeoutMs)
	}

	const attachSocket = (socket: any) => {
		currentSocket = socket
		socket.ev.on('event', (eventMap: any) => {
			const connectionUpdate = eventMap['connection.update']
			for (const [event, data] of Object.entries(eventMap)) {
				publicEv.emit(event, data)
			}
			if (connectionUpdate?.connection === 'open') {
				reconnectAttempts = 0
			} else if (connectionUpdate?.connection === 'close') {
				scheduleReconnect(connectionUpdate.lastDisconnect?.error)
			}
		})
	}

	const scheduleReconnect = (error: any) => {
		if (stopped || suppressReconnect || !config.autoReconnect || reconnectTimer || isPairingPending(config) ||
			!(config.shouldReconnect ?? defaultShouldReconnect)({ error, attempt: reconnectAttempts + 1 })) {
			return
		}
		const attempt = reconnectAttempts + 1
		if (Number.isFinite(config.maxReconnectAttempts) && attempt > config.maxReconnectAttempts) {
			logger?.warn?.({ attempt, error }, 'maximum automatic reconnect attempts reached')
			publicEv.emit('connection.update', {
				connection: 'close',
				lastDisconnect: { error, date: new Date() },
				reconnectFailed: true,
				reconnectAttempts
			})
			return
		}
		reconnectAttempts = attempt
		const delay = Math.min(config.reconnectMaxDelayMs ?? 30000, (config.reconnectInitialDelayMs ?? 1000) * 2 ** (attempt - 1))
		logger?.info?.({ attempt, delay }, 'scheduling automatic reconnect')
		publicEv.emit('connection.update', {
			connection: 'connecting',
			isReconnecting: true,
			reconnectAttempt: attempt,
			reconnectDelayMs: delay
		})
		reconnectTimer = setTimeout(() => {
			reconnectTimer = undefined
			if (stopped) return
			try {
				attachSocket(createSocket(config))
			} catch (reconnectError) {
				logger?.error?.({ error: reconnectError, attempt }, 'failed to create replacement socket')
				scheduleReconnect(reconnectError)
			}
		}, delay)
	}

	const reconnect = async () => {
		if (stopped) throw new Error('Socket has been ended')
		if (reconnectTimer) {
			clearTimeout(reconnectTimer)
			reconnectTimer = undefined
		}
		reconnectAttempts = 0
		const previousSocket = currentSocket
		suppressReconnect = true
		try {
			if (previousSocket && previousSocket.connectionState !== 'close') {
				await previousSocket.end()
			}
		} finally {
			suppressReconnect = false
		}
		attachSocket(createSocket(config))
		return proxy
	}

	attachSocket(createSocket(config))

	const proxy: any = new Proxy({}, {
		get(target: any, property: string | symbol) {
			if (property === 'ev') return publicEv
			if (property === 'end') {
				return async (error?: any) => {
					stopped = true
					if (reconnectTimer) {
						clearTimeout(reconnectTimer)
						reconnectTimer = undefined
					}
					return await currentSocket?.end(error)
				}
			}
			if (property === 'reconnect') return reconnect
			if (property === 'connectionState') return getConnectionState()
			if (property === 'isConnected') return isConnected()
			if (property === 'waitForConnection') return waitForConnection
			if (property === 'onConnected') return bindOnConnected(publicEv, isConnected)
			if (property === 'waitForConnectionUpdate') return bindWaitForConnectionUpdate(publicEv)
			if (property === 'onViewOnceMessage') return bindOnViewOnceMessage(publicEv, logger)
			if (property === 'getConnectionHealth') {
				return () => ({
					...(currentSocket?.getConnectionHealth?.() ?? {}),
					state: getConnectionState(),
					isReconnecting: Boolean(reconnectTimer)
				})
			}
			if (Object.prototype.hasOwnProperty.call(target, property)) return target[property]
			const value = currentSocket?.[property]
			return typeof value === 'function' ? value.bind(currentSocket) : value
		},
		set(target: any, property: string | symbol, value: any) {
			target[property] = value
			return true
		},
		defineProperty(target: any, property: string | symbol, descriptor: PropertyDescriptor) {
			Object.defineProperty(target, property, descriptor)
			return true
		},
		deleteProperty(target: any, property: string | symbol) {
			delete target[property]
			return true
		}
	})
	return proxy
}

const makeWASocket = (config: UserFacingSocketConfig): ReturnType<typeof makeCommunitiesSocket> => {
	const cfg: any = config || {}
	const browser = resolveAutoAndroidBrowser({
		autoAndroidIdentity: cfg.autoAndroidIdentity,
		explicitBrowser: cfg.browser,
		registered: !!cfg.auth?.creds?.me
	})
	const newConfig: any = {
		...DEFAULT_CONNECTION_CONFIG,
		...cfg,
		...(browser ? { browser } : {})
	}
	applyPerformanceMode(newConfig, cfg)
	if (cfg.version === undefined && (newConfig.autoUpdateWaWebVersion || newConfig.fetchLiveWaWebVersion)) {
		newConfig.versionReady = getLiveWaWebVersion(newConfig.waWebVersionFetchOptions).then(resolvedVersion => {
			newConfig.version = resolvedVersion
			newConfig.logger?.info?.({ version: resolvedVersion }, 'using live cached WhatsApp Web version')
		}).catch(error => {
			newConfig.version = DEFAULT_CONNECTION_CONFIG.version
			newConfig.logger?.warn?.({ error, fallbackVersion: newConfig.version }, 'could not fetch latest WhatsApp Web version; using bundled version')
		})
	}
	if (newConfig.autoReconnect) {
		return makeReconnectableSocket(newConfig)
	}
	return attachSupunEnhancements(makeCommunitiesSocket(newConfig), newConfig, cfg)
}

export const makeWASocketWithLatestVersion = async (config: any = {}, fetchOptions: any = {}) => {
	if (config.version) return makeWASocket(config)
	const version = await getLiveWaWebVersion(fetchOptions)
	const logger = config.logger || DEFAULT_CONNECTION_CONFIG.logger
	logger?.info?.({ version }, 'using live cached WhatsApp Web version')
	return makeWASocket({ ...config, version })
}

export default makeWASocket

