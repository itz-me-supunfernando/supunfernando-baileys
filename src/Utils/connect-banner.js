/* supunfernando-baileys — Maintained by Mr. Supun Fernando (https://supunofc.site). */
import fs from 'fs';
import os from 'os';

const ANSI_REGEX = /\x1b\[[0-9;]*m/g;
const GRAPHEME_SEGMENTER = new Intl.Segmenter('en', { granularity: 'grapheme' });

const BRAND_INFO = {
    engineName: 'SUPUNFERNANDO VIP BAILEYS',
    creator: 'Mr. Supun Fernando',
    website: 'https://supunofc.site',
    youtube: 'darkshadow_zap',
    whatsapp: 'https://whatsapp.com/channel/0029Vb76Ri8JkK7GrUmDbp1x'
};

const LOGO_LINES = [
    '███████╗██╗   ██╗██████╗ ██╗   ██╗███╗   ██╗    ██╗   ██╗██╗██████╗ ',
    '██╔════╝██║   ██║██╔══██╗██║   ██║████╗  ██║    ██║   ██║██║██╔══██╗',
    '███████╗██║   ██║██████╔╝██║   ██║██╔██╗ ██║    ██║   ██║██║██████╔╝',
    '╚════██║██║   ██║██╔═══╝ ██║   ██║██║╚██╗██║    ╚██╗ ██╔╝██║██╔═══╝ ',
    '███████║╚██████╔╝██║     ╚██████╔╝██║ ╚████║     ╚████╔╝ ██║██║     ',
    '╚══════╝ ╚═════╝ ╚═╝      ╚═════╝ ╚═╝  ╚═══╝      ╚═══╝  ╚═╝╚═╝     '
];

const GRADIENT_PALETTE = [
    [0, 245, 212],   // Cyber Mint
    [0, 187, 249],   // Electric Cyan
    [123, 97, 255],  // Neon Indigo
    [241, 91, 181]   // Hyper Magenta
];

function readPackageMeta() {
    try {
        const raw = fs.readFileSync(new URL('../../package.json', import.meta.url), 'utf8');
        const parsed = JSON.parse(raw);
        return {
            name: parsed.name || 'supunfernando-vip-baileys',
            version: parsed.version || '0.0.1'
        };
    }
    catch {
        return {
            name: 'supunfernando-vip-baileys',
            version: '0.0.1'
        };
    }
}

function detectColorMode() {
    if (process.env.NO_COLOR && process.env.NO_COLOR !== '') {
        return 'none';
    }
    if (process.env.FORCE_COLOR === '0') {
        return 'none';
    }
    const colorTerm = (process.env.COLORTERM || '').toLowerCase();
    const term = (process.env.TERM || '').toLowerCase();
    if (colorTerm === 'truecolor' || colorTerm === '24bit') {
        return 'truecolor';
    }
    if (process.env.FORCE_COLOR && process.env.FORCE_COLOR !== '0') {
        return 'truecolor';
    }
    if (term.includes('256color') || process.stdout?.isTTY) {
        return 'truecolor';
    }
    return '256';
}

function rgbToAnsi256(r, g, b) {
    if (r === g && g === b) {
        if (r < 8) return 16;
        if (r > 248) return 231;
        return Math.round(((r - 8) / 247) * 24) + 232;
    }
    return 16 + 36 * Math.round((r / 255) * 5) + 6 * Math.round((g / 255) * 5) + Math.round((b / 255) * 5);
}

function fgRgb(r, g, b, mode, bold = false) {
    if (mode === 'none') return '';
    const prefix = bold ? '\x1b[1m' : '';
    if (mode === 'truecolor') {
        return `${prefix}\x1b[38;2;${r};${g};${b}m`;
    }
    return `${prefix}\x1b[38;5;${rgbToAnsi256(r, g, b)}m`;
}

function styleText(text, rgb, mode, bold = false) {
    if (mode === 'none') return text;
    return `${fgRgb(rgb[0], rgb[1], rgb[2], mode, bold)}${text}\x1b[0m`;
}

function dimText(text, mode) {
    if (mode === 'none') return text;
    return `\x1b[2m${text}\x1b[0m`;
}

function interpolatePalette(palette, t) {
    const clamped = Math.max(0, Math.min(1, t));
    const scaled = clamped * (palette.length - 1);
    const idx = Math.min(palette.length - 2, Math.floor(scaled));
    const localT = scaled - idx;
    const c1 = palette[idx];
    const c2 = palette[idx + 1];
    return [
        Math.round(c1[0] + (c2[0] - c1[0]) * localT),
        Math.round(c1[1] + (c2[1] - c1[1]) * localT),
        Math.round(c1[2] + (c2[2] - c1[2]) * localT)
    ];
}

function gradientText(text, palette, mode, bold = false) {
    if (mode === 'none') return text;
    const chars = Array.from(GRAPHEME_SEGMENTER.segment(text), s => s.segment);
    const total = Math.max(1, chars.length - 1);
    let out = bold ? '\x1b[1m' : '';
    for (let i = 0; i < chars.length; i++) {
        const ch = chars[i];
        if (ch === ' ') {
            out += ' ';
            continue;
        }
        const [r, g, b] = interpolatePalette(palette, i / total);
        out += `${fgRgb(r, g, b, mode, false)}${ch}`;
    }
    return out + '\x1b[0m';
}

function stripAnsi(str) {
    return String(str).replace(ANSI_REGEX, '');
}

function graphemeWidth(grapheme) {
    if (!grapheme) return 0;
    if (/^[\p{Mn}\p{Me}\p{Cf}]+$/u.test(grapheme)) return 0;
    if (/[\p{Extended_Pictographic}\p{Regional_Indicator}]/u.test(grapheme)) return 2;
    const cp = grapheme.codePointAt(0);
    if (
        (cp >= 0x1100 && cp <= 0x115F) ||
        (cp >= 0x2E80 && cp <= 0x9FFF) ||
        (cp >= 0xAC00 && cp <= 0xD7AF) ||
        (cp >= 0xF900 && cp <= 0xFAFF) ||
        (cp >= 0xFE10 && cp <= 0xFE6F) ||
        (cp >= 0xFF01 && cp <= 0xFF60) ||
        (cp >= 0xFFE0 && cp <= 0xFFE6)
    ) {
        return 2;
    }
    return 1;
}

function visualWidth(str) {
    const clean = stripAnsi(str);
    let width = 0;
    for (const { segment } of GRAPHEME_SEGMENTER.segment(clean)) {
        width += graphemeWidth(segment);
    }
    return width;
}

function truncateVisual(str, maxWidth) {
    const text = String(str ?? '');
    if (visualWidth(text) <= maxWidth) return text;
    if (maxWidth <= 1) return '…'.slice(0, maxWidth);
    let width = 0;
    let out = '';
    for (const { segment } of GRAPHEME_SEGMENTER.segment(text)) {
        const w = graphemeWidth(segment);
        if (width + w > maxWidth - 1) break;
        out += segment;
        width += w;
    }
    return `${out}…`;
}

function padRightVisual(str, targetWidth) {
    const diff = targetWidth - visualWidth(str);
    return diff > 0 ? str + ' '.repeat(diff) : str;
}

function centerVisual(str, targetWidth) {
    const w = visualWidth(str);
    if (w >= targetWidth) return str;
    const left = Math.floor((targetWidth - w) / 2);
    const right = targetWidth - w - left;
    return ' '.repeat(left) + str + ' '.repeat(right);
}

function formatPhoneFromJid(jid) {
    if (!jid || typeof jid !== 'string') return 'Unknown';
    const rawUser = jid.split('@')[0]?.split(':')[0] || '';
    if (!rawUser) return jid;
    return /^\d+$/.test(rawUser) ? `+${rawUser}` : rawUser;
}

function formatTimestamp(date = new Date()) {
    const pad = (n) => String(n).padStart(2, '0');
    return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())} ` +
        `${pad(date.getHours())}:${pad(date.getMinutes())}:${pad(date.getSeconds())}`;
}

function formatLatency(ms) {
    if (typeof ms !== 'number' || Number.isNaN(ms) || ms < 0) return 'N/A';
    return ms >= 1000 ? `${(ms / 1000).toFixed(2)}s` : `${Math.round(ms)}ms`;
}

function buildUsageBar(ratio, width, mode) {
    const clamped = Math.max(0, Math.min(1, ratio));
    const filled = Math.round(clamped * width);
    const empty = Math.max(0, width - filled);
    const filledStr = '█'.repeat(filled);
    const emptyStr = '░'.repeat(empty);
    if (mode === 'none') {
        return `[${filledStr}${emptyStr}]`;
    }
    const barColor = clamped > 0.85
        ? [255, 95, 109]
        : clamped > 0.65
            ? [255, 195, 113]
            : [0, 245, 212];
    return `${dimText('[', mode)}${styleText(filledStr, barColor, mode)}${dimText(emptyStr, mode)}${dimText(']', mode)}`;
}

function collectTelemetry({ sock, config, latencyMs }) {
    const pkg = readPackageMeta();
    const me = sock?.user || sock?.authState?.creds?.me || {};
    const jid = me?.id || 'Unavailable';
    const phone = formatPhoneFromJid(me?.id);
    const pushName = me?.name || 'Not Set';
    const lid = me?.lid || null;

    const waVersion = Array.isArray(config?.version) ? `v${config.version.join('.')}` : 'Default';
    const browserLabel = Array.isArray(config?.browser) ? config.browser.slice(0, 2).join(' / ') : 'Unknown';

    const mem = process.memoryUsage();
    const rssMb = mem.rss / (1024 * 1024);
    const totalSysMb = os.totalmem() / (1024 * 1024);
    const memRatio = totalSysMb > 0 ? rssMb / totalSysMb : 0;
    const heapMb = mem.heapUsed / (1024 * 1024);

    return {
        pkgName: pkg.name,
        pkgVersion: pkg.version,
        pushName,
        phone,
        jid,
        lid,
        waVersion,
        browserLabel,
        latency: formatLatency(latencyMs),
        connectedAt: formatTimestamp(new Date()),
        nodeVersion: process.version,
        osLabel: `${os.platform()}/${os.arch()}`,
        hostname: os.hostname(),
        cpuCount: os.cpus()?.length || 1,
        heapText: `${heapMb.toFixed(1)} MB`,
        rssText: `${rssMb.toFixed(1)} MB`,
        memRatio
    };
}

export function formatConnectBanner({ sock, config, latencyMs, columns } = {}) {
    const mode = detectColorMode();
    const t = collectTelemetry({ sock, config, latencyMs });
    const detectedCols = typeof columns === 'number'
        ? columns
        : (process.stdout?.isTTY && typeof process.stdout.columns === 'number' ? process.stdout.columns : 80);

    const BORDER_CLR = [72, 202, 228];
    const LABEL_CLR = [160, 174, 192];
    const VALUE_CLR = [241, 245, 249];
    const OK_CLR = [0, 255, 157];
    const ACCENT_CLR = [0, 187, 249];
    const LINK_CLR = [125, 211, 252];
    const GOLD_CLR = [253, 224, 71];

    const memBar = buildUsageBar(t.memRatio, 8, mode);
    const statusValue = `${styleText('● CONNECTED', OK_CLR, mode, true)}  ${dimText('•', mode)}  ${styleText(`Handshake ${t.latency}`, ACCENT_CLR, mode)}`;

    const sections = [
        {
            title: 'SESSION TELEMETRY',
            rows: [
                { icon: '▸', iconClr: OK_CLR, label: 'Status', value: statusValue, raw: false },
                { icon: '▸', iconClr: ACCENT_CLR, label: 'User', value: `${t.pushName} (${t.phone})`, valClr: VALUE_CLR, raw: true },
                { icon: '▸', iconClr: ACCENT_CLR, label: 'JID', value: t.jid, valClr: VALUE_CLR, raw: true },
                ...(t.lid ? [{ icon: '▸', iconClr: ACCENT_CLR, label: 'LID', value: t.lid, valClr: VALUE_CLR, raw: true }] : []),
                { icon: '▸', iconClr: ACCENT_CLR, label: 'Client', value: `${t.browserLabel} • WA ${t.waVersion}`, valClr: VALUE_CLR, raw: true },
                { icon: '▸', iconClr: ACCENT_CLR, label: 'Time', value: t.connectedAt, valClr: VALUE_CLR, raw: true }
            ]
        },
        {
            title: 'RUNTIME ENVIRONMENT',
            rows: [
                { icon: '▸', iconClr: ACCENT_CLR, label: 'Engine', value: `${t.pkgName} v${t.pkgVersion} • Node ${t.nodeVersion}`, valClr: VALUE_CLR, raw: true },
                { icon: '▸', iconClr: ACCENT_CLR, label: 'System', value: `${t.osLabel} (${t.cpuCount} ${t.cpuCount === 1 ? 'core' : 'cores'}) • ${t.hostname}`, valClr: VALUE_CLR, raw: true },
                { icon: '▸', iconClr: ACCENT_CLR, label: 'Memory', value: `${styleText(`RSS ${t.rssText} / Heap ${t.heapText}`, VALUE_CLR, mode)} ${memBar}`, raw: false }
            ]
        },
        {
            title: 'CREATOR & OFFICIAL CHANNELS',
            rows: [
                { icon: '◆', iconClr: GOLD_CLR, label: 'Creator', value: BRAND_INFO.creator, valClr: GOLD_CLR, boldVal: true, raw: true },
                { icon: '◆', iconClr: ACCENT_CLR, label: 'Website', value: BRAND_INFO.website, valClr: LINK_CLR, raw: true },
                { icon: '◆', iconClr: ACCENT_CLR, label: 'YouTube', value: BRAND_INFO.youtube, valClr: LINK_CLR, raw: true },
                { icon: '◆', iconClr: OK_CLR, label: 'WhatsApp', value: BRAND_INFO.whatsapp, valClr: LINK_CLR, raw: true }
            ]
        }
    ];

    if (detectedCols > 0 && detectedCols < 72) {
        const rail = styleText('┃', BORDER_CLR, mode);
        const out = [''];
        out.push(`${rail} ${gradientText(`◆ ${BRAND_INFO.engineName} v${t.pkgVersion} ◆`, GRADIENT_PALETTE, mode, true)}`);
        for (const sec of sections) {
            out.push(`${rail} ${styleText(`── ${sec.title} ──`, ACCENT_CLR, mode, true)}`);
            for (const row of sec.rows) {
                const icon = styleText(row.icon, row.iconClr, mode, true);
                const lbl = styleText(row.label.padEnd(8), LABEL_CLR, mode);
                const val = row.raw
                    ? styleText(row.value, row.valClr || VALUE_CLR, mode, !!row.boldVal)
                    : row.value;
                out.push(`${rail} ${icon} ${lbl} : ${val}`);
            }
        }
        out.push('');
        return out.join('\n');
    }

    const innerWidth = 70;
    const bLeft = styleText('│', BORDER_CLR, mode);
    const bRight = styleText('│', BORDER_CLR, mode);
    const wrapBox = (content) => `${bLeft}${padRightVisual(content, innerWidth)}${bRight}`;
    const makeDivider = (title) => {
        const pill = `─[ ${title} ]`;
        const fillCount = Math.max(0, innerWidth - visualWidth(pill));
        return `${styleText('├', BORDER_CLR, mode)}${styleText('─[ ', BORDER_CLR, mode)}${gradientText(title, GRADIENT_PALETTE, mode, true)}${styleText(' ]' + '─'.repeat(fillCount), BORDER_CLR, mode)}${styleText('┤', BORDER_CLR, mode)}`;
    };

    const lines = [
        '',
        styleText(`╭${'─'.repeat(innerWidth)}╮`, BORDER_CLR, mode),
        wrapBox('')
    ];

    for (const logoLine of LOGO_LINES) {
        const coloredLogo = gradientText(logoLine, GRADIENT_PALETTE, mode, true);
        lines.push(wrapBox(centerVisual(coloredLogo, innerWidth)));
    }

    const subtitle = `◆  ${BRAND_INFO.engineName}  •  v${t.pkgVersion}  ◆`;
    lines.push(wrapBox(centerVisual(gradientText(subtitle, GRADIENT_PALETTE, mode, true), innerWidth)));
    lines.push(wrapBox(''));

    const prefixLen = 15;
    const maxValWidth = innerWidth - prefixLen - 1;

    for (const sec of sections) {
        lines.push(makeDivider(sec.title));
        for (const row of sec.rows) {
            const icon = styleText(row.icon, row.iconClr, mode, true);
            const lbl = styleText(row.label.padEnd(8), LABEL_CLR, mode);
            let valText = row.raw
                ? styleText(truncateVisual(row.value, maxValWidth), row.valClr || VALUE_CLR, mode, !!row.boldVal)
                : row.value;
            if (!row.raw && visualWidth(valText) > maxValWidth) {
                valText = styleText(truncateVisual(stripAnsi(valText), maxValWidth), VALUE_CLR, mode);
            }
            lines.push(wrapBox(`  ${icon} ${lbl} : ${valText}`));
        }
    }

    lines.push(styleText(`╰${'─'.repeat(innerWidth)}╯`, BORDER_CLR, mode));
    lines.push('');
    return lines.join('\n');
}

export function setupConnectBanner(sock, config = {}) {
    if (!sock?.ev || config?.disableConnectBanner === true || config?.printConnectBanner === false) {
        return;
    }
    if (process.env.SUPUN_NO_BANNER === '1' || process.env.SUPUNMD_NO_BANNER === '1') {
        return;
    }

    const createdAt = Date.now();
    let hasLogged = false;

    sock.ev.on('connection.update', (update) => {
        try {
            if (update?.connection !== 'open' || hasLogged) {
                return;
            }
            hasLogged = true;
            const banner = formatConnectBanner({
                sock,
                config,
                latencyMs: Date.now() - createdAt
            });
            process.stdout.write(`${banner}\n`);
        }
        catch {
            // Never allow connect banner logging errors to break socket execution
        }
    });
}
