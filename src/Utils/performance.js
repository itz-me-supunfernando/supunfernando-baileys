/* supunfernando-baileys — Maintained by Mr. Supun Fernando (https://supunofc.site). */
export const PERFORMANCE_MODE_DEFAULTS = Object.freeze({
    balanced: {
        syncFullHistory: true,
        generateHighQualityLinkPreview: true,
        fireInitQueries: true,
        markOnlineOnConnect: true,
        emitOwnEvents: true,
        groupMetadataCacheTTL: 5 * 60 * 1000,
        groupMetadataCacheMax: 500,
        msgRetryCounterCacheTTL: 5 * 60 * 1000,
        msgRetryCounterCacheMax: 1000,
        dedupCacheTTL: 5 * 60 * 1000,
        dedupCacheMax: 2000,
        lazySweep: false,
        autoEmitPresences: true,
        maxCommitRetries: 3,
        maxEventListeners: 64
    },
    high: {
        syncFullHistory: true,
        generateHighQualityLinkPreview: true,
        fireInitQueries: true,
        markOnlineOnConnect: true,
        emitOwnEvents: true,
        groupMetadataCacheTTL: 10 * 60 * 1000,
        groupMetadataCacheMax: 2000,
        msgRetryCounterCacheTTL: 10 * 60 * 1000,
        msgRetryCounterCacheMax: 5000,
        dedupCacheTTL: 10 * 60 * 1000,
        dedupCacheMax: 5000,
        lazySweep: false,
        autoEmitPresences: true,
        maxCommitRetries: 5,
        maxEventListeners: 128
    },
    'low-memory': {
        syncFullHistory: false,
        generateHighQualityLinkPreview: false,
        fireInitQueries: false,
        markOnlineOnConnect: true,
        emitOwnEvents: true,
        groupMetadataCacheTTL: 2 * 60 * 1000,
        groupMetadataCacheMax: 100,
        msgRetryCounterCacheTTL: 2 * 60 * 1000,
        msgRetryCounterCacheMax: 256,
        dedupCacheTTL: 2 * 60 * 1000,
        dedupCacheMax: 500,
        lazySweep: true,
        autoEmitPresences: false,
        maxCommitRetries: 3,
        maxEventListeners: 32
    },
    nano: {
        syncFullHistory: false,
        generateHighQualityLinkPreview: false,
        fireInitQueries: false,
        markOnlineOnConnect: false,
        emitOwnEvents: false,
        groupMetadataCacheTTL: 60 * 1000,
        groupMetadataCacheMax: 50,
        msgRetryCounterCacheTTL: 60 * 1000,
        msgRetryCounterCacheMax: 128,
        dedupCacheTTL: 60 * 1000,
        dedupCacheMax: 256,
        lazySweep: true,
        autoEmitPresences: false,
        maxCommitRetries: 2,
        maxEventListeners: 24
    },
    'ultra-low-latency': {
        syncFullHistory: false,
        generateHighQualityLinkPreview: false,
        fireInitQueries: false,
        markOnlineOnConnect: false,
        emitOwnEvents: false,
        groupMetadataCacheTTL: 60 * 1000,
        groupMetadataCacheMax: 50,
        msgRetryCounterCacheTTL: 60 * 1000,
        msgRetryCounterCacheMax: 128,
        dedupCacheTTL: 60 * 1000,
        dedupCacheMax: 256,
        lazySweep: true,
        autoEmitPresences: false,
        maxCommitRetries: 2,
        maxEventListeners: 24
    }
});

export function getPerformanceModeDefaults(mode = 'balanced') {
    return PERFORMANCE_MODE_DEFAULTS[mode] || PERFORMANCE_MODE_DEFAULTS.balanced;
}

/**
 * Applies preset performance defaults to a merged socket config without
 * clobbering any option explicitly supplied by the caller.
 *
 * @param {Record<string, any>} config
 * @param {string | Record<string, any>} [modeOrExplicit]
 * @param {Record<string, any>} [explicitConfig]
 */
export function applyPerformanceMode(config, modeOrExplicit, explicitConfig = {}) {
    const mode = typeof modeOrExplicit === 'string'
        ? modeOrExplicit
        : (config?.performanceMode || 'balanced');
    const callerOverrides = typeof modeOrExplicit === 'object' && modeOrExplicit !== null
        ? modeOrExplicit
        : (explicitConfig || {});
    const preset = getPerformanceModeDefaults(mode);
    const applied = { ...config, performanceMode: mode, _perfDefaults: preset };

    // Keep backward-compatible defaults unless a non-balanced mode is chosen
    if (mode !== 'balanced' || callerOverrides.performanceMode) {
        if (callerOverrides.syncFullHistory === undefined) {
            applied.syncFullHistory = preset.syncFullHistory;
        }
        if (callerOverrides.generateHighQualityLinkPreview === undefined) {
            applied.generateHighQualityLinkPreview = preset.generateHighQualityLinkPreview;
        }
        if (callerOverrides.fireInitQueries === undefined) {
            applied.fireInitQueries = preset.fireInitQueries;
        }
        if (callerOverrides.markOnlineOnConnect === undefined) {
            applied.markOnlineOnConnect = preset.markOnlineOnConnect;
        }
        if (callerOverrides.emitOwnEvents === undefined) {
            applied.emitOwnEvents = preset.emitOwnEvents;
        }
        if (callerOverrides.maxEventListeners === undefined) {
            applied.maxEventListeners = preset.maxEventListeners;
        }
        if (callerOverrides.transactionOpts === undefined && preset.maxCommitRetries) {
            applied.transactionOpts = {
                ...(applied.transactionOpts || {}),
                maxCommitRetries: preset.maxCommitRetries
            };
        }
    }
    return applied;
}

/**
 * Bounded TTL message deduplicator to drop redelivered / storm-duplicate stanzas
 * before expensive Signal decryption runs.
 */
export class MessageDeduplicator {
    constructor({ max = 2000, ttlMs = 5 * 60 * 1000 } = {}) {
        this._max = max;
        this._ttlMs = ttlMs;
        this._seen = new Map();
    }

    static key(id, remoteJid, participant) {
        return participant ? `${remoteJid}:${participant}:${id}` : `${remoteJid}:${id}`;
    }

    isDuplicate(id, remoteJid, participant) {
        const k = MessageDeduplicator.key(id, remoteJid, participant);
        const now = Date.now();
        const expiresAt = this._seen.get(k);
        if (expiresAt !== undefined) {
            if (expiresAt > now) {
                return true;
            }
            this._seen.delete(k);
        }
        if (this._seen.size >= this._max) {
            this.prune();
            if (this._seen.size >= this._max) {
                const oldestKey = this._seen.keys().next().value;
                if (oldestKey !== undefined) {
                    this._seen.delete(oldestKey);
                }
            }
        }
        this._seen.set(k, now + this._ttlMs);
        return false;
    }

    has(id, remoteJid, participant) {
        const k = MessageDeduplicator.key(id, remoteJid, participant);
        const expiresAt = this._seen.get(k);
        if (expiresAt === undefined) {
            return false;
        }
        if (expiresAt <= Date.now()) {
            this._seen.delete(k);
            return false;
        }
        return true;
    }

    forget(id, remoteJid, participant) {
        return this._seen.delete(MessageDeduplicator.key(id, remoteJid, participant));
    }

    prune() {
        const now = Date.now();
        for (const [k, exp] of this._seen) {
            if (exp <= now) {
                this._seen.delete(k);
            }
        }
    }

    clear() {
        this._seen.clear();
    }

    get size() {
        return this._seen.size;
    }
}

/**
 * In-flight request deduplicator: N concurrent calls for the same key share a
 * single IQ/HTTP promise rather than flooding WhatsApp servers with identical bursts.
 */
export class RequestCoalescer {
    constructor() {
        this._inflight = new Map();
    }

    get(key, fn) {
        const existing = this._inflight.get(key);
        if (existing) {
            return existing;
        }
        const promise = Promise.resolve()
            .then(() => fn())
            .finally(() => {
                if (this._inflight.get(key) === promise) {
                    this._inflight.delete(key);
                }
            });
        this._inflight.set(key, promise);
        return promise;
    }

    get size() {
        return this._inflight.size;
    }

    drop(key) {
        this._inflight.delete(key);
    }

    clear() {
        this._inflight.clear();
    }
}

const LEVEL_VALUES = { trace: 10, debug: 20, info: 30, warn: 40, error: 50, fatal: 60 };

export function isLogEnabled(logger, level) {
    try {
        const loggerLevel = logger?.level ?? 'info';
        const current = LEVEL_VALUES[loggerLevel] ?? LEVEL_VALUES.info;
        const target = LEVEL_VALUES[level] ?? LEVEL_VALUES.debug;
        return target >= current;
    }
    catch {
        return false;
    }
}

export function lazyLog(logger, level, fn) {
    if (!isLogEnabled(logger, level)) {
        return;
    }
    try {
        const args = fn();
        logger[level](...args);
    }
    catch {
        // never crash because of logging
    }
}

export function runBackground(fn, onError) {
    Promise.resolve().then(fn).catch(err => {
        if (onError) {
            try {
                onError(err);
            }
            catch {
                // ignore
            }
        }
    });
}

export function safeAsync(fn, onError) {
    return async (...args) => {
        try {
            return await fn(...args);
        }
        catch (err) {
            if (onError) {
                try {
                    onError(err);
                }
                catch {
                    // ignore
                }
            }
            return undefined;
        }
    };
}

export function createConcurrencyLimit(limit = 8) {
    let active = 0;
    const queue = [];
    function next() {
        if (queue.length === 0 || active >= limit) {
            return;
        }
        active++;
        const { fn, resolve, reject } = queue.shift();
        Promise.resolve().then(fn).then(
            v => {
                active--;
                resolve(v);
                next();
            },
            e => {
                active--;
                reject(e);
                next();
            }
        );
    }
    return function limited(fn) {
        return new Promise((resolve, reject) => {
            queue.push({ fn, resolve, reject });
            next();
        });
    };
}

export function memoizeAsync(fn, { ttlMs = 60_000, max = 1000 } = {}) {
    const cache = new Map();
    const coalescer = new RequestCoalescer();
    return function memoized(key) {
        const cached = cache.get(key);
        if (cached && cached.expiresAt > Date.now()) {
            return Promise.resolve(cached.value);
        }
        return coalescer.get(key, async () => {
            const fresh = cache.get(key);
            if (fresh && fresh.expiresAt > Date.now()) {
                return fresh.value;
            }
            const value = await fn(key);
            if (cache.size >= max) {
                const firstKey = cache.keys().next().value;
                if (firstKey !== undefined) {
                    cache.delete(firstKey);
                }
            }
            cache.set(key, { value, expiresAt: Date.now() + ttlMs });
            return value;
        });
    };
}
