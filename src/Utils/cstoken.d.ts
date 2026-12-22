/* supunfernando-vip-baileys — Maintained by Mr. Supun Fernando (https://supunofc.site). */
export function shouldSendCsToken(jid: string | undefined): boolean;
export function generateCsToken(opts: {
    jid: string;
    nctSalt?: Uint8Array | Buffer;
    getLIDForPN?: (jid: string) => Promise<string | undefined>;
}): Promise<Buffer | undefined>;
