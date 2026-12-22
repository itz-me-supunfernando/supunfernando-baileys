/* supunfernando-vip-baileys — Maintained by Mr. Supun Fernando (https://supunofc.site). */
export type PerformanceMode = 'balanced' | 'high' | 'low-memory' | 'nano' | 'ultra-low-latency';

export interface PerformancePreset {
    syncFullHistory: boolean;
    generateHighQualityLinkPreview: boolean;
    fireInitQueries: boolean;
    markOnlineOnConnect: boolean;
    emitOwnEvents: boolean;
    groupMetadataCacheTTL: number;
    groupMetadataCacheMax: number;
    msgRetryCounterCacheTTL: number;
    msgRetryCounterCacheMax: number;
    dedupCacheTTL: number;
    dedupCacheMax: number;
    lazySweep: boolean;
    autoEmitPresences: boolean;
    maxCommitRetries: number;
    maxEventListeners: number;
}

export declare const PERFORMANCE_MODE_DEFAULTS: Record<PerformanceMode, PerformancePreset>;
export function getPerformanceModeDefaults(mode?: PerformanceMode): PerformancePreset;
export function applyPerformanceMode<T extends Record<string, any>>(
    config: T,
    modeOrExplicit?: PerformanceMode | Record<string, any>,
    explicitConfig?: Record<string, any>
): T & { performanceMode: string; _perfDefaults: PerformancePreset };

export class MessageDeduplicator {
    constructor(opts?: { max?: number; ttlMs?: number });
    static key(id: string, remoteJid: string, participant?: string): string;
    isDuplicate(id: string, remoteJid: string, participant?: string): boolean;
    has(id: string, remoteJid: string, participant?: string): boolean;
    forget(id: string, remoteJid: string, participant?: string): boolean;
    prune(): void;
    clear(): void;
    readonly size: number;
}

export class RequestCoalescer {
    constructor();
    get<T>(key: string, fn: () => Promise<T>): Promise<T>;
    drop(key: string): void;
    clear(): void;
    readonly size: number;
}

export function isLogEnabled(logger: any, level: 'trace' | 'debug' | 'info' | 'warn' | 'error' | 'fatal'): boolean;
export function lazyLog(logger: any, level: 'trace' | 'debug' | 'info', fn: () => any[]): void;
export function runBackground(fn: () => Promise<void>, onError?: (err: any) => void): void;
export function safeAsync<T extends (...args: any[]) => Promise<any>>(
    fn: T,
    onError?: (err: any) => void
): (...args: Parameters<T>) => Promise<Awaited<ReturnType<T>> | undefined>;
export function createConcurrencyLimit(limit?: number): <T>(fn: () => Promise<T>) => Promise<T>;
export function memoizeAsync<T>(
    fn: (key: string) => Promise<T>,
    opts?: { ttlMs?: number; max?: number }
): (key: string) => Promise<T>;
