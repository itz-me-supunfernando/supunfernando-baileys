/* supunfernando-baileys — Maintained by Mr. Supun Fernando (https://supunofc.site). */
/* supunfernando-vip-baileys newsletter theme & wallpaper helper. */
import { readFile, unlink } from 'node:fs/promises';
import { Boom } from '../Foundation/boom.js';
import { proto } from '../../WAProto/index.js';
import { isJidNewsletter } from '../WABinary/index.js';
import { encryptedStream, getWAUploadToServer } from '../Utils/messages-media.js';
import { CHAT_THEMES, CHAT_THEME_BACKGROUNDS } from './chat-theme.js';
import { COLOR_PRESETS } from './group-theme.js';

const EXTRA_COLOR_PRESETS = {
    red: COLOR_PRESETS.merah,
    blue: COLOR_PRESETS.biru,
    darkblue: COLOR_PRESETS.birutua,
    lightblue: COLOR_PRESETS.birumuda,
    skyblue: COLOR_PRESETS.birumuda,
    green: COLOR_PRESETS.hijau,
    darkgreen: COLOR_PRESETS.hijautua,
    lightgreen: COLOR_PRESETS.hijaumuda,
    yellow: COLOR_PRESETS.kuning,
    gold: COLOR_PRESETS.emas,
    orange: COLOR_PRESETS.oren,
    purple: COLOR_PRESETS.ungu,
    white: COLOR_PRESETS.putih,
    black: COLOR_PRESETS.hitam,
    dark: COLOR_PRESETS.gelap,
    gray: COLOR_PRESETS.abu,
    grey: COLOR_PRESETS.abu,
    brown: COLOR_PRESETS.cokelat
};

const ALL_COLOR_PRESETS = { ...COLOR_PRESETS, ...EXTRA_COLOR_PRESETS };

const toArgb = (hex) => (0xff000000 | Number.parseInt(hex, 16)) >>> 0;

const parseColor = (value) => {
    const key = String(value || '').replace(/^#/, '').toLowerCase().trim();
    if (ALL_COLOR_PRESETS[key]) {
        return ALL_COLOR_PRESETS[key];
    }
    if (/^[0-9a-f]{6}$/i.test(key)) {
        return { hex: key, theme: null };
    }
    throw new Boom(`Unrecognized color: ${value}`, { statusCode: 400 });
};

const resolveColorSchemeId = (value) => {
    const raw = String(value || '').trim();
    const key = raw.replace(/^#/, '').toLowerCase();
    if (ALL_COLOR_PRESETS[key]?.theme) {
        return ALL_COLOR_PRESETS[key].theme;
    }
    if (CHAT_THEMES.includes(raw) || /@(Minimal|Tonal|Tonal@Minimal)$/i.test(raw)) {
        return raw;
    }
    throw new Boom(`Invalid theme/bubble "${value}". Use a preset color or theme ID like Royal-Blue@Minimal.`, { statusCode: 400 });
};

const resolveImageBuffer = async (image) => {
    if (Buffer.isBuffer(image)) {
        return image;
    }
    if (image instanceof Uint8Array) {
        return Buffer.from(image.buffer, image.byteOffset, image.byteLength);
    }
    const source = typeof image === 'string' ? image : image?.url;
    if (!source || typeof source !== 'string') {
        throw new Boom('image must be a Buffer, Uint8Array, file path, or HTTP(S) URL', { statusCode: 400 });
    }
    if (/^https?:\/\//i.test(source)) {
        const res = await fetch(source, { signal: AbortSignal.timeout(30000) });
        if (!res.ok) {
            throw new Boom(`Failed to download newsletter wallpaper: HTTP ${res.status}`, { statusCode: 502 });
        }
        return Buffer.from(await res.arrayBuffer());
    }
    return readFile(source);
};

/**
 * Set chat theme, bubble theme & color, or background wallpaper image on a WhatsApp Newsletter (Channel).
 */
export const makeNewsletterTheme = (sock) => {
    if (typeof sock?.relayMessage !== 'function') {
        throw new Boom('makeNewsletterTheme: sock with relayMessage() is required', { statusCode: 400 });
    }

    const uploadWallpaper = typeof sock.refreshMediaConn === 'function'
        ? getWAUploadToServer({
            customUploadHosts: [],
            fetchAgent: undefined,
            logger: sock.logger,
            options: {}
        }, sock.refreshMediaConn)
        : async (filePath, args) => sock.waUploadToServer(filePath, {
            ...args,
            mediaType: 'image'
        });

    return async (newsletterJid, options = {}) => {
        if (!newsletterJid || !isJidNewsletter(newsletterJid)) {
            throw new Boom('newsletterJid must be a valid @newsletter JID', { statusCode: 400 });
        }
        if (!options || typeof options !== 'object' || Array.isArray(options)) {
            throw new Boom('options must be an object', { statusCode: 400 });
        }

        const inferredType = options.type ?? (options.image ? 'image' : (options.theme && !options.color ? 'theme' : 'color'));
        const {
            color,
            dark,
            bubble,
            theme,
            noDoodle = false,
            id,
            image,
            dimLevel = 0
        } = options;

        const themeSetting = { settingTimestampMs: Date.now() };
        let description;

        if (bubble || theme) {
            themeSetting.colorSchemeId = resolveColorSchemeId(bubble || theme);
        }

        if (inferredType === 'reset') {
            themeSetting.clearTheme = true;
            description = 'Newsletter theme reset to default';
        } else if (inferredType === 'theme') {
            if (!themeSetting.colorSchemeId) {
                throw new Boom('theme or bubble is required when type is "theme"', { statusCode: 400 });
            }
            const paired = CHAT_THEME_BACKGROUNDS[themeSetting.colorSchemeId];
            if (paired) {
                themeSetting.solidColor = {
                    backgroundLightArgb: paired[0],
                    backgroundDarkArgb: paired[1],
                    isDoodleEnabled: !noDoodle
                };
            }
            description = `Newsletter theme set to ${themeSetting.colorSchemeId}`;
        } else if (inferredType === 'image') {
            if (!image) {
                throw new Boom('image is required when type is "image"', { statusCode: 400 });
            }
            if (typeof sock.waUploadToServer !== 'function') {
                throw new Boom('waUploadToServer is not available on this socket', { statusCode: 500 });
            }
            if (!Number.isFinite(dimLevel) || dimLevel < 0 || dimLevel > 1) {
                throw new Boom('dimLevel must be a number between 0 and 1', { statusCode: 400 });
            }
            const imgBuf = await resolveImageBuffer(image);
            if (!imgBuf.length) {
                throw new Boom('Newsletter wallpaper image buffer is empty', { statusCode: 400 });
            }
            const { mediaKey, encFilePath, fileEncSha256, fileSha256 } = await encryptedStream(
                imgBuf,
                'chat-wallpaper-image',
                { logger: sock.logger }
            );
            try {
                const { directPath } = await uploadWallpaper(encFilePath, {
                    fileEncSha256B64: fileEncSha256.toString('base64'),
                    mediaType: 'chat-wallpaper-image',
                    timeoutMs: 30000
                });
                themeSetting.customImage = {
                    directPath,
                    mediaKey,
                    fileEncSha256,
                    fileSha256,
                    dimLevel
                };
                description = 'Newsletter custom background image applied';
            } finally {
                await unlink(encFilePath).catch(() => { });
            }
        } else if (inferredType === 'stock' || inferredType === 'live') {
            if (!id || typeof id !== 'string') {
                throw new Boom(`id is required for type "${inferredType}"`, { statusCode: 400 });
            }
            if (!Number.isFinite(dimLevel) || dimLevel < 0 || dimLevel > 1) {
                throw new Boom('dimLevel must be a number between 0 and 1', { statusCode: 400 });
            }
            if (inferredType === 'live') {
                themeSetting.animatedWallpaper = { animatedWallpaperId: id, dimLevel };
                description = `Newsletter live wallpaper ID: ${id}`;
            } else {
                themeSetting.stockImage = { stockImageId: id, dimLevel };
                description = `Newsletter stock wallpaper ID: ${id}`;
            }
        } else if (inferredType === 'color') {
            if (!color) {
                throw new Boom('color is required when type is "color" (e.g. "pink", "blue", "#1e90ff")', { statusCode: 400 });
            }
            const light = parseColor(color);
            const darkColor = parseColor(dark || color);
            themeSetting.colorSchemeId = themeSetting.colorSchemeId || light.theme || 'Pink@Minimal';
            themeSetting.solidColor = {
                backgroundLightArgb: toArgb(light.hex),
                backgroundDarkArgb: toArgb(darkColor.hex),
                colorLight: `#${light.hex}`,
                colorDark: `#${darkColor.hex}`,
                isDoodleEnabled: !noDoodle
            };
            description = dark
                ? `Newsletter color light #${light.hex}, dark #${darkColor.hex}`
                : `Newsletter color #${light.hex}`;
        } else {
            throw new Boom('type must be one of: color, image, theme, stock, live, reset', { statusCode: 400 });
        }

        const messageId = await sock.relayMessage(newsletterJid, {
            protocolMessage: {
                type: proto.Message.ProtocolMessage.Type.CHAT_THEME_SETTING || 34,
                chatThemeSetting: themeSetting
            }
        }, {
            additionalAttributes: { type: 'media' }
        });

        return { success: true, messageId, description };
    };
};
