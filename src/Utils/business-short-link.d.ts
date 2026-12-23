/* supunfernando-baileys — Maintained by Mr. Supun Fernando (https://supunofc.site). */
export interface BusinessShortLinkResult {
    code: string | null;
    phone: string | null;
    url: string;
    message: string;
    messageEnabled: boolean;
    qrUrl: string;
    source?: 'whatsapp-biz' | 'wa-me' | 'wa-me-fallback';
}

export interface BusinessShortLinkOptions {
    jid?: string;
    phone?: string;
    code?: string;
    message?: string;
    enabled?: boolean;
    type?: string;
}

export declare const extractPhoneDigits: (jidOrPhone?: string) => string;
export declare const buildBusinessShortLink: (opts?: BusinessShortLinkOptions) => BusinessShortLinkResult;
export declare const parseBusinessShortLinkNode: (result: any, fallback?: BusinessShortLinkOptions) => BusinessShortLinkResult;
export declare const makeBusinessShortLinkMethods: (deps: { authState: any; query: any; logger?: any }) => {
    buildShortLink: (optsOrPhone?: string | BusinessShortLinkOptions, maybeMessage?: string) => BusinessShortLinkResult;
    getBusinessShortLink: (opts?: BusinessShortLinkOptions) => Promise<BusinessShortLinkResult>;
    createBusinessShortLink: (opts?: BusinessShortLinkOptions) => Promise<BusinessShortLinkResult>;
    updateBusinessShortLinkMessage: (message: string, enabled?: boolean) => Promise<BusinessShortLinkResult>;
    revokeBusinessShortLink: (opts?: { type?: string }) => Promise<{ revoked: boolean; error?: string }>;
};
