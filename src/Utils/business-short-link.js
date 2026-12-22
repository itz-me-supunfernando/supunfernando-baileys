/* supunfernando-baileys — Maintained by Mr. Supun Fernando (https://supunofc.site). */
import { S_WHATSAPP_NET } from '../WABinary/jid-utils.js';

const getBinaryNodeChild = (node, childTag) => (
    Array.isArray(node?.content) ? node.content.find((c) => c?.tag === childTag) : undefined
);

const WA_ME_BASE = 'https://wa.me';

/**
 * Extract digits-only phone number from a JID or phone string.
 */
export const extractPhoneDigits = (jidOrPhone) => {
    if (!jidOrPhone) {
        return '';
    }
    const raw = String(jidOrPhone).split('@')[0].split(':')[0];
    return raw.replace(/\D/g, '');
};

/**
 * Build a WhatsApp Business short link (https://wa.me/message/<code> or https://wa.me/<phone>?text=...).
 */
export const buildBusinessShortLink = ({ phone, jid, code, message, enabled = true } = {}) => {
    const cleanCode = code ? String(code).trim().replace(/^https?:\/\/wa\.me\/message\//i, '').replace(/\/+$/, '') : '';
    const digits = extractPhoneDigits(phone || jid);
    const hasMessage = enabled !== false && typeof message === 'string' && message.trim().length > 0;
    const trimmedMessage = hasMessage ? message.trim() : '';

    let url = '';
    if (cleanCode) {
        url = `${WA_ME_BASE}/message/${cleanCode}`;
        if (hasMessage) {
            url += `?text=${encodeURIComponent(trimmedMessage)}`;
        }
    }
    else if (digits) {
        url = `${WA_ME_BASE}/${digits}`;
        if (hasMessage) {
            url += `?text=${encodeURIComponent(trimmedMessage)}`;
        }
    }

    return {
        code: cleanCode || null,
        phone: digits || null,
        url,
        message: trimmedMessage,
        messageEnabled: Boolean(hasMessage),
        qrUrl: url ? `https://api.qrserver.com/v1/create-qr-code/?size=512x512&data=${encodeURIComponent(url)}` : ''
    };
};

export const parseBusinessShortLinkNode = (result, fallback = {}) => {
    const qrNode = getBinaryNodeChild(result, 'qr')
        || getBinaryNodeChild(result, 'short_link')
        || getBinaryNodeChild(result, 'business_profile');
    const code = qrNode?.attrs?.code
        || qrNode?.attrs?.short_code
        || getBinaryNodeChild(qrNode, 'code')?.content?.toString()
        || undefined;
    const messageNode = getBinaryNodeChild(qrNode, 'message')
        || getBinaryNodeChild(qrNode, 'prefilled_message');
    const message = qrNode?.attrs?.message
        || messageNode?.content?.toString()
        || fallback.message
        || '';
    const enabledAttr = qrNode?.attrs?.enabled ?? messageNode?.attrs?.enabled;
    const enabled = enabledAttr !== undefined
        ? enabledAttr === 'true' || enabledAttr === '1'
        : fallback.enabled ?? Boolean(message);

    return buildBusinessShortLink({
        code,
        phone: fallback.phone,
        jid: fallback.jid,
        message,
        enabled
    });
};

export const makeBusinessShortLinkMethods = ({ authState, query, logger }) => {
    const getMyJid = () => authState?.creds?.me?.id || '';

    const buildShortLink = (optsOrPhone, maybeMessage) => {
        if (typeof optsOrPhone === 'string') {
            const looksLikeMessage = !/^\+?\d[\d\s\-()]{5,}$/.test(optsOrPhone) && !optsOrPhone.includes('@');
            if (looksLikeMessage && maybeMessage === undefined) {
                return buildBusinessShortLink({ jid: getMyJid(), message: optsOrPhone, enabled: true });
            }
            return buildBusinessShortLink({
                phone: optsOrPhone,
                jid: optsOrPhone.includes('@') ? optsOrPhone : getMyJid(),
                message: maybeMessage,
                enabled: maybeMessage !== undefined
            });
        }
        const opts = optsOrPhone && typeof optsOrPhone === 'object' ? optsOrPhone : {};
        return buildBusinessShortLink({
            jid: opts.jid || getMyJid(),
            phone: opts.phone,
            code: opts.code,
            message: opts.message,
            enabled: opts.enabled
        });
    };

    const getBusinessShortLink = async (opts = {}) => {
        const myJid = opts.jid || getMyJid();
        try {
            const result = await query({
                tag: 'iq',
                attrs: {
                    to: S_WHATSAPP_NET,
                    type: 'get',
                    xmlns: 'w:qr'
                },
                content: [
                    {
                        tag: 'qr',
                        attrs: {
                            type: opts.type || 'message',
                            action: 'get'
                        }
                    }
                ]
            });
            const parsed = parseBusinessShortLinkNode(result, {
                jid: myJid,
                phone: opts.phone,
                message: opts.message,
                enabled: opts.enabled
            });
            return { ...parsed, source: parsed.code ? 'whatsapp-biz' : 'wa-me' };
        }
        catch (err) {
            logger?.debug?.({ err }, 'w:qr getBusinessShortLink failed; falling back to wa.me short link');
            return {
                ...buildShortLink({ jid: myJid, phone: opts.phone, message: opts.message, enabled: opts.enabled }),
                source: 'wa-me-fallback'
            };
        }
    };

    const createBusinessShortLink = async (opts = {}) => {
        const myJid = opts.jid || getMyJid();
        const message = typeof opts.message === 'string' ? opts.message.trim() : '';
        const enabled = opts.enabled !== undefined ? Boolean(opts.enabled) : Boolean(message);
        const qrAttrs = {
            type: opts.type || 'message',
            action: 'set'
        };
        const content = [];
        if (enabled && message) {
            content.push({
                tag: 'message',
                attrs: { enabled: 'true' },
                content: Buffer.from(message)
            });
        }
        try {
            const result = await query({
                tag: 'iq',
                attrs: {
                    to: S_WHATSAPP_NET,
                    type: 'set',
                    xmlns: 'w:qr'
                },
                content: [
                    {
                        tag: 'qr',
                        attrs: qrAttrs,
                        content: content.length ? content : undefined
                    }
                ]
            });
            const parsed = parseBusinessShortLinkNode(result, {
                jid: myJid,
                phone: opts.phone,
                message,
                enabled
            });
            return { ...parsed, source: parsed.code ? 'whatsapp-biz' : 'wa-me' };
        }
        catch (err) {
            logger?.debug?.({ err }, 'w:qr createBusinessShortLink failed; falling back to wa.me short link');
            return {
                ...buildShortLink({ jid: myJid, phone: opts.phone, message, enabled }),
                source: 'wa-me-fallback'
            };
        }
    };

    const updateBusinessShortLinkMessage = async (message, enabled = true) => {
        return createBusinessShortLink({
            message: enabled ? (message || '') : '',
            enabled: Boolean(enabled && message)
        });
    };

    const revokeBusinessShortLink = async (opts = {}) => {
        try {
            await query({
                tag: 'iq',
                attrs: {
                    to: S_WHATSAPP_NET,
                    type: 'set',
                    xmlns: 'w:qr'
                },
                content: [
                    {
                        tag: 'qr',
                        attrs: {
                            type: opts.type || 'message',
                            action: 'revoke'
                        }
                    }
                ]
            });
            return { revoked: true };
        }
        catch (err) {
            logger?.debug?.({ err }, 'w:qr revokeBusinessShortLink failed');
            return { revoked: false, error: err?.message || String(err) };
        }
    };

    return {
        buildShortLink,
        getBusinessShortLink,
        createBusinessShortLink,
        updateBusinessShortLinkMessage,
        revokeBusinessShortLink
    };
};
