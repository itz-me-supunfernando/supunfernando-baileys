/* supunfernando-baileys — Maintained by Mr. Supun Fernando (https://supunofc.site). */
/* supunfernando-vip-baileys — Split-Grid VIP Dock Interactive Card Helper. */
import { readFile } from 'node:fs/promises';
import { Boom } from '../Foundation/boom.js';

const resolveImageInput = async (image) => {
    if (!image) return undefined;
    if (Buffer.isBuffer(image) || image instanceof Uint8Array) return Buffer.from(image);
    if (typeof image === 'string') {
        if (/^https?:\/\//i.test(image)) return { url: image };
        return readFile(image);
    }
    if (typeof image === 'object' && image.url) return image;
    return image;
};

const formatPills = (pills = []) => {
    if (!Array.isArray(pills) || !pills.length) return '';
    return pills
        .map((p) => String(p || '').trim())
        .filter(Boolean)
        .map((p) => `[ ${p} ]`)
        .join('  ');
};

/**
 * Send a "Split-Grid VIP Dock" interactive card:
 * - Optional top hero image
 * - Status pills strip + bold title + description body
 * - Quick Reply / URL / Copy / Call / Select buttons (all-version compatible)
 */
export const sendVipDock = async (sock, jid, opts = {}, relayOpts = {}) => {
    if (!sock?.sendMessage) {
        throw new Boom('sendVipDock requires a valid connected socket', { statusCode: 400 });
    }
    if (!jid) {
        throw new Boom('sendVipDock requires a target jid', { statusCode: 400 });
    }

    const title = opts.title ? `*${String(opts.title).trim()}*` : '';
    const pillsLine = formatPills(opts.pills || opts.badges);
    const desc = String(opts.text ?? opts.body ?? opts.description ?? '').trim();
    const bodyText = [title, pillsLine, desc].filter(Boolean).join('\n\n') || 'VIP Control Center';

    const imageInput = await resolveImageInput(opts.image);
    const rawButtons = Array.isArray(opts.buttons) ? opts.buttons : [];
    const buttons = rawButtons.map((btn, idx) => {
        if (btn?.name && btn?.buttonParamsJson != null) return btn;
        const type = btn?.type || (btn?.url ? 'url' : btn?.copy || btn?.couponCode ? 'copy' : btn?.phoneNumber || btn?.phone ? 'call' : 'quick_reply');
        return {
            type,
            id: btn?.id ?? `vip_dock_${idx + 1}`,
            displayText: btn?.displayText ?? btn?.text ?? btn?.label ?? `Action ${idx + 1}`,
            ...(btn?.url ? { url: btn.url } : {}),
            ...(btn?.copy || btn?.couponCode ? { couponCode: btn.copy ?? btn.couponCode } : {}),
            ...(btn?.phoneNumber || btn?.phone ? { phoneNumber: btn.phoneNumber ?? btn.phone } : {}),
            ...(btn?.sections ? { sections: btn.sections } : {})
        };
    });

    const payload = {
        ...(imageInput ? { image: imageInput } : {}),
        ...(opts.title && !imageInput ? { title: String(opts.title) } : {}),
        ...(opts.subtitle ? { subtitle: String(opts.subtitle) } : {}),
        text: bodyText,
        ...(opts.footer ? { footer: String(opts.footer) } : {}),
        ...(buttons.length ? { buttons, nativeFlowButtons: true } : {})
    };

    return sock.sendMessage(jid, payload, relayOpts);
};
