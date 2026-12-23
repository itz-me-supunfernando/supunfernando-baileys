/* supunfernando-vip-baileys — Maintained by Mr. Supun Fernando (https://supunofc.site). */
export function makeCacheManagerAuthState(store: any, sessionKey: string): Promise<{
    clearState: () => Promise<void>;
    saveCreds: () => Promise<void>;
    state: {
        creds: any;
        keys: {
            get: (type: any, ids: any) => Promise<Record<string, any>>;
            set: (data: any) => Promise<void>;
        };
    };
}>;
export default makeCacheManagerAuthState;
