/* supunfernando-baileys — Maintained by Mr. Supun Fernando (https://supunofc.site). */
import { isJidNewsletter, isJidGroup, isJidStatusBroadcast } from '../WABinary/index.js';
import { hmacSign } from './crypto.js';

export const shouldSendCsToken = (jid) => {
    if (!jid) {
        return false;
    }
    return !isJidGroup(jid) && !isJidNewsletter(jid) && !isJidStatusBroadcast(jid);
};

export const generateCsToken = async ({ jid, nctSalt, getLIDForPN }) => {
    if (!nctSalt?.length || !shouldSendCsToken(jid)) {
        return undefined;
    }
    const lid = await getLIDForPN?.(jid);
    if (!lid) {
        return undefined;
    }
    return hmacSign(Buffer.from(lid), nctSalt, 'sha256');
};
