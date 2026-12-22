/* supunfernando-baileys — Maintained by Mr. Supun Fernando (https://supunofc.site). */
/* supunfernando-vip-baileys — On-Device Scam & Phishing Fraud Detection (100% local, zero external requests). */
import { isJidGroup, isJidNewsletter, isJidStatusBroadcast } from '../WABinary/index.js';
import { getContentType, normalizeMessageContent } from './messages.js';

const URL_REGEX = /https?:\/\/[^\s<>"{}|\\^`[\]]+/gi;
const IP_URL_REGEX = /^https?:\/\/(?:\d{1,3}\.){3}\d{1,3}(?::\d+)?(?:\/|$)/i;

const SUSPICIOUS_SHORTENERS = new Set([
    'bit.ly', 'tinyurl.com', 't.co', 'goo.gl', 'ow.ly', 'is.gd', 'buff.ly',
    'rebrand.ly', 'cutt.ly', 'rb.gy', 'shorturl.at', 'tiny.cc', 'ngrok.io', 'ngrok-free.app'
]);

const LOOKALIKE_BRAND_PATTERNS = [
    /(?:whatsapp|whatsap|watsapp|meta|facebook|instagram|paypal|binance|coinbase|bank)[^./]*\.(?!com$|org$|net$|whatsapp\.com$)[a-z]{2,}/i,
    /(?:verify|secure|login|update|unlock|account|support)[-.](?:whatsapp|wa|meta|bank)/i
];

const SCAM_RULES = [
    {
        id: 'otp_harvest',
        score: 45,
        reason: 'Requests OTP, PIN, or verification code',
        pattern: /\b(otp|verification\s*code|6[\s-]*digit\s*code|pin\s*number|cvv|passcode|two[\s-]*step\s*pin)\b/i
    },
    {
        id: 'urgency_account_threat',
        score: 30,
        reason: 'Uses urgent account suspension or ban threats',
        pattern: /\b(account\s*(?:will\s*be\s*)?(?:banned|suspended|deleted|locked|deactivated)|verify\s*(?:your\s*)?account\s*(?:now|immediately|within\s*\d+)|urgent\s*action\s*required)\b/i
    },
    {
        id: 'prize_lottery_scam',
        score: 35,
        reason: 'Claims unexpected lottery, prize, or reward',
        pattern: /\b(congratulations|you\s*(?:have\s*)?won|claim\s*your\s*(?:prize|reward|bonus|gift)|lottery\s*winner|free\s*(?:cash|iphone|usdt|btc))\b/i
    },
    {
        id: 'crypto_investment_scam',
        score: 30,
        reason: 'Promises guaranteed crypto or investment returns',
        pattern: /\b(guaranteed\s*(?:profit|return)|double\s*your\s*(?:money|crypto|btc|usdt)|send\s*\d+.*receive\s*\d+|airdrop\s*claim)\b/i
    },
    {
        id: 'impersonation_support',
        score: 30,
        reason: 'Impersonates official support or security team',
        pattern: /\b(whatsapp\s*(?:support|security|team|admin)|official\s*meta\s*support|bank\s*security\s*department)\b/i
    }
];

export const extractMessageText = (message) => {
    if (!message) {
        return '';
    }
    if (typeof message === 'string') {
        return message;
    }
    const content = normalizeMessageContent(message.message || message);
    if (!content || typeof content !== 'object') {
        return '';
    }
    const type = getContentType(content);
    const body = type ? content[type] : undefined;
    if (typeof body === 'string') {
        return body;
    }
    return [
        content.conversation,
        body?.text,
        body?.caption,
        body?.title,
        body?.description,
        body?.footerText,
        body?.body?.text,
        body?.header?.title
    ]
        .filter((part) => typeof part === 'string' && part.trim())
        .join('\n');
};

/**
 * Analyze a message or text string locally for scam / phishing indicators.
 */
export const analyzeMessageForScam = (input, options = {}) => {
    const threshold = Number.isFinite(options.threshold) ? options.threshold : 40;
    const text = extractMessageText(input);
    if (!text) {
        return { isScam: false, score: 0, riskLevel: 'low', reasons: [], urls: [], text: '' };
    }

    let score = 0;
    const reasons = [];

    for (const rule of SCAM_RULES) {
        if (rule.pattern.test(text)) {
            score += rule.score;
            reasons.push(rule.reason);
        }
    }

    const urls = text.match(URL_REGEX) || [];
    for (const rawUrl of urls) {
        if (IP_URL_REGEX.test(rawUrl)) {
            score += 40;
            reasons.push(`Raw IP URL detected: ${rawUrl}`);
            continue;
        }
        try {
            const host = new URL(rawUrl).hostname.toLowerCase().replace(/^www\./, '');
            if (SUSPICIOUS_SHORTENERS.has(host)) {
                score += 20;
                reasons.push(`Shortened/tunnel URL detected: ${host}`);
            }
            if (LOOKALIKE_BRAND_PATTERNS.some((rx) => rx.test(rawUrl))) {
                score += 45;
                reasons.push(`Lookalike phishing domain detected: ${host}`);
            }
        } catch {
            // ignore malformed URL
        }
    }

    const clampedScore = Math.min(100, score);
    const riskLevel = clampedScore >= 70 ? 'high' : clampedScore >= threshold ? 'medium' : 'low';
    return {
        isScam: clampedScore >= threshold,
        score: clampedScore,
        riskLevel,
        reasons: [...new Set(reasons)],
        urls,
        text
    };
};

/**
 * Attach local on-device scam detection to a socket.
 * Emits `scam.alert` on `sock.ev` when a suspicious message arrives.
 */
export const attachScamAlert = (sock, options = {}, logger) => {
    const cfg = typeof options === 'object' && options !== null ? options : {};
    const threshold = Number.isFinite(cfg.threshold) ? cfg.threshold : 40;
    const onlyUnknown = cfg.onlyUnknown !== false;
    const includeGroups = cfg.includeGroups === true;

    const handler = ({ messages }) => {
        if (!Array.isArray(messages)) {
            return;
        }
        for (const msg of messages) {
            const key = msg?.key;
            const chatJid = key?.remoteJid;
            if (!key || key.fromMe || !chatJid || isJidStatusBroadcast(chatJid) || isJidNewsletter(chatJid)) {
                continue;
            }
            if (!includeGroups && isJidGroup(chatJid)) {
                continue;
            }
            if (onlyUnknown && typeof cfg.isKnownContact === 'function' && cfg.isKnownContact(key.participant || chatJid, msg)) {
                continue;
            }
            const result = analyzeMessageForScam(msg, { threshold });
            if (!result.isScam) {
                continue;
            }
            const alert = {
                key,
                chatJid,
                senderJid: key.participant || chatJid,
                ...result,
                message: msg
            };
            logger?.warn?.({ chatJid, score: alert.score, riskLevel: alert.riskLevel, reasons: alert.reasons }, 'on-device scam alert triggered');
            sock.ev?.emit?.('scam.alert', alert);
            try {
                cfg.onAlert?.(alert);
            } catch {
                // ignore user callback errors
            }
        }
    };

    sock.ev.on('messages.upsert', handler);
    return () => sock.ev.off?.('messages.upsert', handler);
};
