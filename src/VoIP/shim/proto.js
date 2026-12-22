/* supunfernando-baileys — Maintained by Mr. Supun Fernando (https://supunofc.site). */
import { resolveBaileysModule } from './baileys-resolve.js';

let cachedProto;

export async function getProto() {
    if (cachedProto) return cachedProto;
    const mod = await resolveBaileysModule();
    cachedProto = mod.proto;
    return cachedProto;
}
