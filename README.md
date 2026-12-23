<div align="center">
<img src="https://capsule-render.vercel.app/api?type=waving&height=220&color=0:ff6b6b,40:f06595,100:845ef7&text=supunfernando-baileys&fontAlignY=40&fontSize=36&fontColor=ffffff&desc=All-in-One%20Zero-Dependency%20WhatsApp%20Web%20API%20for%20Production%20Bots&descAlignY=60&descSize=16" alt="Header Banner" />

<br/>

<a href="https://supunofc.site">
  <kbd>
    <img src="https://i.ibb.co/DgsW9Whf/file-000000005ad481fa850ebacefc504e9c.png" alt="WhatsApp Baileys 2027" width="720" />
  </kbd>
</a>

<br/><br/>

# 🧑‍💻 supunfernando-baileys 🇱🇰

<p>
  <img src="https://img.shields.io/badge/Node.js-%3E%3D20-339933?style=for-the-badge&logo=nodedotjs&logoColor=white" />
  <img src="https://img.shields.io/badge/WhatsApp-25D366?style=for-the-badge&logo=whatsapp&logoColor=white" />
  <img src="https://img.shields.io/badge/WebSocket-010101?style=for-the-badge&logo=socketdotio&logoColor=white" />
  <img src="https://img.shields.io/badge/MessageBuilder-v4.7-7F5AF0?style=for-the-badge" />
  <img src="https://img.shields.io/badge/CommandEngine-O(1)-00C853?style=for-the-badge" />
  <img src="https://img.shields.io/badge/VoIP-Audio%20%26%20Video-blue?style=for-the-badge" />
  <img src="https://img.shields.io/badge/AIRich-HTML%20%26%20A2UI-9cf?style=for-the-badge" />
  <img src="https://img.shields.io/badge/Private%20Relay-sPR-FF4500?style=for-the-badge" />
  <img src="https://img.shields.io/badge/license-Apache--2.0-blue?style=for-the-badge" />
</p>

<p>
  <img src="https://img.shields.io/badge/version-0.0.18-25D366?style=flat-square" />
  <img src="https://img.shields.io/badge/module-ESM-303846?style=flat-square" />
  <img src="https://img.shields.io/badge/dependencies-0%20runtime-7c3aed?style=flat-square" />
  <img src="https://img.shields.io/badge/maintained%20by-Mr.%20Supun%20Fernando-black?style=flat-square" />
  <img src="https://img.shields.io/badge/GitHub-itz--me--supunfernando-181717?style=flat-square&logo=github" />
</p>

**Next-generation, zero-runtime-dependency, all-in-one WhatsApp Multi-Device automation engine — no browser required for core messaging.**  
High-performance ESM-first Baileys protocol toolkit featuring **O(1) `CommandEngine`**, **Built-in Anti-Ban Wrapper**, **Ultra-Low-Latency Performance Presets**, **Pairing Code & QR Auth**, **Terminal HUD Connect Banner**, **MessageBuilder v4.7 (`MB`)**, **AIRich (`sock.aiRich()`) & HTML Mini Apps**, **CFC-CCH v2.0.0**, **Private Relay (`sPR`)**, **Group & Newsletter Themes**, **Channel Status Stories**, **VoIP Audio/Video/Screen-Share Calls & Call Recorder**, **Voice Recognition**, **Multi-DB Auth**, and **Account Health Signals**.

<br/>

</div>

---

## 📑 Table of Contents

- [✨ Overview](#-overview)
- [📦 Installation & Imports](#-installation--imports)
- [⚡ CommandEngine (O(1) Built-in Router)](#-commandengine-o1-built-in-router)
- [🔑 Authentication & Connection](#-authentication--connection)
  - [1. Basic Connection & Auto-Reconnect](#1-basic-connection--auto-reconnect)
  - [2. Pairing Code Authentication](#2-pairing-code-authentication)
  - [3. Terminal Connect Banner](#3-terminal-connect-banner)
- [⚙️ Configuration Options](#️-configuration-options)
- [🗄️ Multi-Database Auth States & Store](#️-multi-database-auth-states--store)
- [📡 Event Handling & LID / PN Addressing](#-event-handling--lid--pn-addressing)
- [✉️ Sending & Receiving Messages](#️-sending--receiving-messages)
  - [Text, Mentions & Replies](#text-mentions--replies)
  - [Media Messages & Optional Media Libraries](#media-messages--optional-media-libraries)
  - [Downloading Received Media & View-Once](#downloading-received-media--view-once)
  - [Reactions, Editing, Deleting & Pinning](#reactions-editing-deleting--pinning)
  - [Interactive CTA Rows, NativeFlow, Lists, Audio Stickers & Chat Shortcuts](#interactive-cta-rows-nativeflow-lists-audio-stickers--chat-shortcuts)
  - [Polls, Photo Polls, Timed Polls, Quiz & Pagination](#polls-photo-polls-timed-polls-quiz--pagination)
  - [Albums & Paired Image+Video](#albums--paired-imagevideo)
  - [Location, Contacts, Sticker Packs & Songs](#location-contacts-sticker-packs--songs)
  - [Rich Link Cards, External Ad Reply & Split Payments](#rich-link-cards-external-ad-reply--split-payments)
- [🎨 MessageBuilder v4.7 (`MB`)](#-messagebuilder-v47-mb)
  - [Buttons, Native Flow & Carousels](#buttons-native-flow--carousels)
  - [AIRich, A2UI Cards & HTML Mini Apps](#airich-a2ui-cards--html-mini-apps)
- [📦 CFC-CCH v2.0.0 (`cfc`)](#-cfc-cch-v200-cfc)
- [🕶️ Private Relay (`sPR` / `sendPrivateRelay`)](#️-private-relay-spr--sendprivaterelay)
- [🖼️ WhatsApp Web Screenshot (`sock.wweb`)](#️-whatsapp-web-screenshot-sockwweb)
- [📢 Status, Status Stickers & Group Status](#-status-status-stickers--group-status)
- [👥 Group Management, Group Theme, Admin Labels & Business](#-group-management-group-theme-admin-labels--business)
- [📰 Newsletters (Channels) & Channel Status](#-newsletters-channels--channel-status)
- [📞 VoIP Audio, Video, Screen-Share & Recorder](#-voip-audio-video-screen-share--recorder)
- [🎤 Voice Recognition (`voiceRecognition`)](#-voice-recognition-voicerecognition)
- [🆔 Username, Profile, Privacy & Business](#-username-profile-privacy--business)
- [⏰ Scheduled Messages & Modern WA Message API](#-scheduled-messages--modern-wa-message-api)
- [🛡️ Account Health, Anti-Ban & Low-Latency Tuning](#️-account-health-anti-ban--low-latency-tuning)
- [🌐 Community & Support](#-community--support)
- [📄 License](#-license)

---

## ✨ Overview

**`supunfernando-baileys`** is a **zero-runtime-dependency**, ESM-first WhatsApp Multi-Device library for Node.js maintained by **Mr. Supun Fernando** (`itz-me-supunfernando`). It communicates directly with WhatsApp Web servers over WebSocket and Noise encryption without requiring a headless browser for messaging, while packing modern protocol extensions, an O(1) `CommandEngine`, built-in anti-ban protection, and integrated message builders out of the box.

| Area | Included Capabilities |
|---|---|
| **Zero-Dep Core & Speed** | Built-in `Foundation/` (`boom`, `cache`, `logger`, `performance`, `antiban`), `performanceMode: 'ultra-low-latency'` / `'nano'` / `'low-memory'` |
| **CommandEngine** | Built-in O(1) command router (`sock.cmd`, `sock.commands`, `sock.cases`, `sock.match`, `sock.loadPlugins`, `CommandBuilder`, `defineCommand`) |
| **Connection & Auth** | Multi-Device WebSocket, QR & 8-char custom pairing codes, built-in `autoReconnect`, `waitForConnection`, `getConnectionHealth`, `ping`, HUD Connect Banner |
| **Session Storage** | Multi-file, Single-file, SQLite (`node:sqlite` zero-dep or `better-sqlite3`), PostgreSQL, MySQL, MongoDB, Redis, NekoDB, Keyv, Cache-Manager, In-Memory Store |
| **Messaging** | Text, media, `interactiveRows` CTA buttons, native `list`, `audioSticker`, `chatTheme`, `sendAlbum`, `sendFakeContact`, `sendPollVote`, `sendHtml` / `sendRichHtml`, split payments, `sendVipDock`, `sendLiveLocation` |
| **MessageBuilder v4.7** | Integrated `MB` (`Button`, `ButtonV2`, `Carousel`, `AIRich`, `Toolkit`), `sock.aiRich()` / `sock.airich()`, A2UI widgets, HTML mini-apps |
| **CFC-CCH v2.0.0** | API-free local group history bundle builder (`cfc(sock).builder()`) with text, images, raw protos, and reactions |
| **Private Relay (`sPR`)** | Selective group delivery (`include` / `exclude` targets, device-mode filtering, `resetGroupSenderKey`) |
| **WhatsApp Web (`wweb`)** | Puppeteer-powered chat/home screenshot helper via `sock.wweb` |
| **Status & Stickers** | Styled statuses, `sendStatus` (close friends audience), status stickers, Group Status, `autoStatus`, `stickerAutoReact` |
| **Groups & Business** | Full group admin, `sock.groupTheme()`, `groupAdminLabel`, `chatLists`, `businessShortLink`, `businessAiAgent`, communities |
| **Channels (Newsletters)** | Full `newsletter*` + `channel*` APIs, `newsletterTheme`, directory search, reactions, polls, pinning, and Channel Status Stories |
| **VoIP Calling** | Built-in WebAssembly + WebRTC VoIP engine (`makeVoipClient`, `Voip`, `makeCallEngine`, `VoipController`, `CallRecorder`, `autoCallAnswer`) with audio/video playlists & screen sharing |
| **Voice Recognition** | Built-in `voiceRecognition` middleware with wake-phrase & quoted-message activation (`voice.command`) |
| **Addressing & Health** | JID aliases (`jidAliases`, `resolveJid`), `checkStatusWA`, `checkNumber`, `filterOptInRecipients`, `scamAlert`, `onViewOnceMessage` + `viewOnceCache` |

> ⚡ **Node.js ≥ 20 is required.** This package is **ESM-first** (`"type": "module"`). Use `import` syntax rather than `require()`.

> ⚠️ **Disclaimer:** This is an unofficial WhatsApp Web API library and is not affiliated with, authorized by, or endorsed by WhatsApp or Meta. Use responsibly and follow WhatsApp's Terms of Service.

---

## 📦 Installation & Imports

```bash
# Using pnpm (Recommended)
pnpm add supunfernando-baileys

# Using npm
npm install supunfernando-baileys

# Using yarn
yarn add supunfernando-baileys
```

### Importing the Socket & Integrated Utilities

```javascript
import makeWASocket, {
    useMultiFileAuthState,
    DisconnectReason,
    CommandBuilder,
    CommandEngine,
    MB,
    Button,
    ButtonV2,
    Carousel,
    AIRich,
    Toolkit,
    cfc,
    sPR,
    makeVoipClient,
    makeCallEngine
} from 'supunfernando-baileys'
```

> 💡 **Zero runtime dependencies & built-in MessageBuilder v4.7.** You do not need to install any separate builder package.

---

## ⚡ CommandEngine (O(1) Built-in Router)

Register prefix commands, regex matchers, cooldowns, and hot-reloadable plugin folders directly on `sock` with O(1) lookup and `extractFastText`:

```javascript
sock.cmd('ping', {
    aliases: ['p'],
    cooldown: '3s',
    desc: 'Check bot latency',
    run: async (ctx) => {
        await ctx.reply('Pong! ⚡')
    }
})

// Register multiple commands at once
sock.commands({
    alive: async (ctx) => ctx.reply('Bot is online!'),
    menu: {
        desc: 'Show interactive menu',
        run: async (ctx) => {
            await new MB.Button(sock)
                .setTitle('Supun Bot Menu')
                .setBody('Pick an option:')
                .addReply('Ping', 'ping')
                .addUrl('Website', 'https://supunofc.site')
                .send(ctx.jid)
        }
    }
})

// Regex / pattern matching, cases, context & plugin directory loading
sock.match(/^hello/i, async (ctx) => ctx.reply('Hi there! 👋'))
sock.cases({
    hi: async (ctx) => ctx.reply('Hey!'),
    bye: async (ctx) => ctx.reply('Goodbye!')
})
sock.extendContext({ ownerName: 'Mr. Supun Fernando' })
sock.setCommandTheme({ prefix: '!' })
sock.onCommand(({ command, sender }) => console.log(`Executed ${command} by ${sender}`))
await sock.loadPlugins('./plugins')
// Reload plugins anytime:
await sock.reloadCommands()
```

---

## 🔑 Authentication & Connection

### 1. Basic Connection & Auto-Reconnect

```javascript
import makeWASocket, {
    makeWASocketWithLatestVersion,
    useMultiFileAuthState
} from 'supunfernando-baileys'
import pino from 'pino'

const { state, saveCreds } = await useMultiFileAuthState('./session')

// Auto-reconnecting socket with exponential backoff & ultra-low-latency preset
const sock = await makeWASocketWithLatestVersion({
    auth: state,
    logger: pino({ level: 'silent' }),
    performanceMode: 'ultra-low-latency',
    autoReconnect: true,
    reconnectInitialDelayMs: 1000,
    reconnectMaxDelayMs: 30000,
    maxReconnectAttempts: Infinity,
    jidAliases: {
        owner: '94712345678'
    }
})

sock.ev.on('creds.update', saveCreds)
sock.onConnected(() => console.log('✅ Connected:', sock.getConnectionHealth()))
await sock.waitForConnection()
await sock.ping()
```

### 2. Pairing Code Authentication

Pair via phone number without scanning a QR code (supports optional 8-character custom codes):

```javascript
import makeWASocket, { useMultiFileAuthState, delay } from 'supunfernando-baileys'

const { state, saveCreds } = await useMultiFileAuthState('./session')

const sock = makeWASocket({
    auth: state,
    syncFullHistory: false
})

if (!sock.authState.creds.registered) {
    await delay(3000)
    // Standard random code, or pass an exact 8-char custom code like 'SUPUN001'
    const code = await sock.requestPairingCode('94712345678', 'SUPUN001')
    console.log('🔑 Pairing Code:', code)
}

sock.ev.on('creds.update', saveCreds)
```

> ℹ️ `requestPairingCode` waits for WhatsApp server confirmation (`link_code_pairing_ref`), enforces Crockford Base32-valid 8-character codes (no `0`, `I`, `O`, or `U`), and throws clear errors on rate limits (`429`), invalid format (`400`), or pending conflicts (`409`).

```javascript
// Auto-resolve live WhatsApp Web version at startup:
import makeWASocket, { getLiveWaWebVersion } from 'supunfernando-baileys'

const liveVersion = await getLiveWaWebVersion()
const sock = makeWASocket({
    auth: state,
    fetchLiveWaWebVersion: true
})
```

### 3. Terminal Connect Banner

When `connection === 'open'` triggers, `supunfernando-baileys` automatically displays a full-color HUD banner (and auto-switches to a compact rail layout on narrow mobile terminals `< 72` columns):

```javascript
const sock = makeWASocket({
    auth: state,
    disableConnectBanner: true // or printConnectBanner: false
})
```

Or disable globally via environment variable: `SUPUN_NO_BANNER=1`.

---

## ⚙️ Configuration Options

Options accepted by `makeWASocket(config)`:

| Option | Default | Description |
|---|---|---|
| `auth` | — | **Required.** Auth state (`creds` and `keys`) from any auth adapter |
| `logger` | Pino instance | Any Pino-compatible logger |
| `version` | Bundled WA Web rev | Protocol version tuple `[major, minor, patch]` |
| `browser` | `['Mac OS', 'Safari', '18.4.1']` | Client browser label shown in Linked Devices (`Browsers.*`) |
| `performanceMode` | `'balanced'` | Resource/latency preset: `'balanced'`, `'high'`, `'low-memory'`, `'nano'`, or `'ultra-low-latency'` |
| `antiban` | `true` | Built-in anti-ban rate-limit wrapper (`false` to disable, or config object) |
| `markOnlineOnConnect` | `true` | Set `false` to keep phone notifications active |
| `syncFullHistory` | `false` | Sync full message history (`false` reduces startup load) |
| `shouldSyncHistoryMessage` | `() => false` | Filter incoming history sync batches |
| `shouldIgnoreJid` | `() => false` | Ignore events from matching JIDs |
| `getMessage` | `async () => undefined` | Provide stored messages for retry/decryption requests |
| `cachedGroupMetadata` | `async () => undefined` | Provide cached group metadata to avoid repeated IQ fetches |
| `emitOwnEvents` | `true` | Emit events for actions sent by this client |
| `fireInitQueries` | `true` | Run initial queries (server props, blocklist, privacy) |
| `generateHighQualityLinkPreview` | `true` | Generate higher-resolution link preview thumbnails |
| `autoReconnect` | `false` | Automatically reconnect with exponential backoff via `makeReconnectableSocket` |
| `reconnectInitialDelayMs` | `1000` | Initial auto-reconnect backoff delay (ms) |
| `reconnectMaxDelayMs` | `30000` | Maximum auto-reconnect backoff delay (ms) |
| `maxReconnectAttempts` | `Infinity` | Max consecutive auto-reconnect attempts |
| `autoUpdateWaWebVersion` | `false` | Automatically fetch cached live WA Web revision (`getLiveWaWebVersion`) before connecting |
| `fetchLiveWaWebVersion` | `false` | Alias for fetching cached live WA Web version on socket startup |
| `autoAndroidIdentity` | `false` | Pair as browser, reconnect as Android Phone identity |
| `autoStatus` | `undefined` | Queue-based auto status view/react (`{ view, react, emojis, delayRangeMs, concurrency }`) |
| `autoCallAnswer` | `undefined` | Auto-answer/record incoming VoIP calls (`{ mode, answerDelaySec, maxCallDurationSec, audioSource }`) |
| `viewOnceCache` | `false` | Capture incoming view-once media (`sock.getViewOnce(messageId)`) |
| `scamAlert` | `undefined` | On-device scam detection (`{ enabled, threshold, onlyUnknown }`) |
| `groupAdminLabel` | `undefined` | Auto-label group admin messages & sync member tags |
| `businessAiAgent` | `undefined` | Pluggable WhatsApp Business AI Agent with handoff |
| `voiceRecognition` | `undefined` | Voice note transcription & wake-phrase command options |
| `jidAliases` | `{}` | Map of alias names to phone numbers or JIDs (`sock.resolveJid`) |
| `disableConnectBanner` | `false` | Set `true` to suppress the startup terminal banner |
| `commandEngineOptions` | `{}` | Options passed to built-in `CommandEngine` |

---

## 🗄️ Multi-Database Auth States & Store

All included auth adapters return `{ state, saveCreds }` (database adapters also provide `clearAuth()` and `close()`):

### Multi-File (Default) & Single-File
```javascript
import { useMultiFileAuthState, useSingleFileAuthState } from 'supunfernando-baileys'

const { state, saveCreds } = await useMultiFileAuthState('./session')
// Or single JSON file:
// const { state, saveCreds } = await useSingleFileAuthState('./session.json')
```

### SQLite (`node:sqlite` built-in or `better-sqlite3`)
```javascript
import { useSqliteAuthState } from 'supunfernando-baileys'

// Zero external dependencies on Node 22.5+:
const { state, saveCreds, clearAuth, close } = await useSqliteAuthState('./session.db')
```

### Keyv, Cache-Manager, PostgreSQL, MySQL, MongoDB, Redis & NekoDB
```javascript
import {
    useKeyvAuthState,
    makeCacheManagerAuthState,
    usePostgresAuthState,
    useMySQLAuthState,
    useMongoAuthState,
    useRedisAuthState,
    useNekoDBAuth
} from 'supunfernando-baileys'

// Keyv per-type routing (npm i keyv @keyv/redis @keyv/mongo)
const keyvAuth = await useKeyvAuthState({
    creds: 'mongodb://localhost:27017/baileys',
    default: 'redis://localhost:6379'
})

// PostgreSQL (npm i pg)
const pgAuth = await usePostgresAuthState({ connectionString: 'postgres://user:pass@localhost:5432/bot', session: 'main-bot' })

// MySQL (npm i mysql2)
const mysqlAuth = await useMySQLAuthState({ uri: 'mysql://user:pass@localhost:3306/bot', session: 'main-bot' })

// MongoDB (npm i mongodb)
const mongoAuth = await useMongoAuthState({ uri: 'mongodb://localhost:27017', dbName: 'bot', session: 'main-bot' })

// Redis (npm i ioredis)
const redisAuth = await useRedisAuthState({ uri: 'redis://localhost:6379', session: 'main-bot' })

// NekoDB
const nekoAuth = await useNekoDBAuth(db, 'baileys_supunfernando_auth')
```

### Cacheable Signal Key Store & In-Memory Store
```javascript
import makeWASocket, {
    makeCacheableSignalKeyStore,
    useMultiFileAuthState,
    makeInMemoryStore
} from 'supunfernando-baileys'

const { state, saveCreds } = await useMultiFileAuthState('./session')
const store = makeInMemoryStore({}) // requires @adiwajshing/keyed-db if used
store.readFromFile('./store.json')
setInterval(() => store.writeToFile('./store.json'), 10_000)

const sock = makeWASocket({
    auth: {
        creds: state.creds,
        keys: makeCacheableSignalKeyStore(state.keys, logger)
    },
    getMessage: async (key) => (await store.loadMessage(key.remoteJid, key.id))?.message
})

store.bind(sock.ev)
sock.ev.on('creds.update', saveCreds)
```

---

## 📡 Event Handling & LID / PN Addressing

Modern WhatsApp sessions frequently address users with `@lid` in addition to `@s.whatsapp.net`. Always inspect `participantAlt` / `remoteJidAlt` or resolve IDs safely:

```javascript
import {
    getContentType,
    normalizeMessageContent
} from 'supunfernando-baileys'

sock.ev.on('messages.upsert', async ({ messages }) => {
    for (const msg of messages) {
        if (!msg.message) continue
        const jid = msg.key.remoteJid
        const sender = msg.key.participantAlt || msg.key.participant || msg.key.remoteJidAlt || jid
        const content = normalizeMessageContent(msg.message)
        const text = content?.conversation || content?.extendedTextMessage?.text || ''

        if (text === '!ping') {
            await sock.sendMessage(jid, { text: 'Pong! 🏓' }, { quoted: msg })
        }
    }
})

// Resolve PN <-> LID, normalize JIDs & manage aliases
const resolved = await sock.findUserId('94712345678@s.whatsapp.net')
sock.setJidAlias('support', '+94 71 234 5678')
await sock.sendMessage('support', { text: 'Hello via alias!' })

const check = await sock.checkNumber('+94712345678')
const devices = await sock.getLinkedDevices()

// Listen for linked-device notifications & incoming view-once media
sock.ev.on('devices.link', (events) => console.log('Device linked:', events))
sock.ev.on('devices.unlink', (events) => console.log('Device unlinked:', events))
sock.onViewOnceMessage((info) => console.log('View-once received:', info))
```

---

## ✉️ Sending & Receiving Messages

### Text, Mentions & Replies

```javascript
// Simple text
await sock.sendMessage(jid, { text: 'Hello from supunfernando-baileys!' })

// Mentions
await sock.sendMessage(groupJid, {
    text: 'Hello @94712345678!',
    mentions: ['94712345678@s.whatsapp.net']
})

// Quoted reply
await sock.sendMessage(jid, { text: 'Replying to your message!' }, { quoted: msg })
```

### Media Messages & Optional Media Libraries

Core installation avoids bundling heavy native binaries (`sharp` / `ffmpeg`). Install optional media packages when thumbnail generation, image resizing, or video frame previews are needed:

```bash
pnpm add sharp           # Primary fast image processor (fallbacks: @napi-rs/image, jimp)
pnpm add fluent-ffmpeg   # Video frames & audio waveform extraction
```

```javascript
import fs from 'fs'

await sock.sendMessage(jid, { image: fs.readFileSync('./photo.jpg'), caption: '🖼️ Image caption' })
await sock.sendMessage(jid, { video: { url: './video.mp4' }, caption: '🎥 Video caption' })
await sock.sendMessage(jid, { audio: { url: './voice.ogg' }, mimetype: 'audio/ogg; codecs=opus', ptt: true })
await sock.sendMessage(jid, { document: { url: './archive.zip' }, mimetype: 'application/zip', fileName: 'archive.zip' })
```

### Downloading Received Media & View-Once

```javascript
import { downloadMediaMessage } from 'supunfernando-baileys'
import fs from 'fs'

const buffer = await downloadMediaMessage(
    msg,
    'buffer',
    {},
    { logger: sock.logger, reuploadRequest: sock.updateMediaMessage }
)
fs.writeFileSync('./downloaded_media', buffer)

// View-once download & cache lookup
const viewOnceBuf = await sock.downloadViewOnce(msg, 'buffer')
const capturedViewOnce = sock.getViewOnce(quotedMsgId)
```

### Reactions, Editing, Deleting & Pinning

```javascript
import { proto } from 'supunfernando-baileys'

await sock.sendReaction(jid, msg.key, '🔥')
await sock.removeReaction(jid, msg.key)
await sock.sendMessage(jid, { text: 'Updated message', edit: sent.key })
await sock.sendMessage(jid, { delete: sent.key })
await sock.sendMessage(jid, { pin: msg.key, type: proto.PinInChat.Type.PIN_FOR_24H })
```

### Interactive CTA Rows, NativeFlow, Lists, Audio Stickers & Chat Shortcuts

```javascript
import {
    getButtonReplyInfo,
    getListReplyInfo,
    getCtaReplyInfo,
    getInteractiveResponse,
    checkNativeFlowButtons
} from 'supunfernando-baileys'

// 1. Modern Interactive NativeFlow (Android, iOS & WhatsApp Web)
await sock.sendMessage(jid, {
    interactive: {
        header: { title: 'Mr. Supun Fernando Store', subtitle: 'Automation', image: { url: './banner.jpg' } },
        body: 'Choose an action below:',
        footer: 'supunfernando-baileys',
        nativeFlow: {
            buttons: [
                { type: 'quick_reply', text: 'Menu', id: 'menu' },
                { type: 'cta_url', text: 'Website', url: 'https://supunofc.site' },
                { type: 'cta_copy', text: 'Copy Code', code: 'SUPUNVIP' },
                { type: 'cta_call', text: 'Call Us', phoneNumber: '+94712345678' },
                { type: 'send_location', text: 'Share Location' },
                {
                    type: 'single_select',
                    title: 'Select Plan',
                    sections: [
                        {
                            title: 'Plans',
                            rows: [
                                { id: 'plan_basic', title: 'Basic', description: 'Starter plan' },
                                { id: 'plan_pro', title: 'Pro', description: 'Full access' }
                            ]
                        }
                    ]
                }
            ]
        }
    }
})

// 2. Classic Buttons, Carousel, Article Card & Lists
await sock.sendButtons(jid, {
    title: 'Quick Menu',
    text: 'Choose an action:',
    footer: 'supunfernando-baileys',
    buttons: [
        { id: 'btn_1', text: 'Option 1' },
        { id: 'btn_2', text: 'Option 2' }
    ]
})

await sock.sendCarousel(jid, {
    cards: [
        {
            title: 'Card 1',
            body: 'First item',
            image: { url: './p1.jpg' },
            buttons: [{ name: 'quick_reply', buttonParamsJson: JSON.stringify({ display_text: 'Select', id: 'c1' }) }]
        }
    ]
})

await sock.sendArticleCard(jid, {
    botName: 'supunfernando-baileys',
    body: 'Article / Link preview card',
    sourceUrl: 'https://supunofc.site'
})

// 3. Split-Grid VIP Dock & View-Once Voice
await sock.sendVipDock(jid, {
    image: './banner.jpg',
    title: 'Control Center',
    pills: ['🟢 Online', '⚡ v0.0.18'],
    text: 'Select an action below:',
    footer: 'supunfernando-baileys',
    buttons: [
        { id: 'quick_run', displayText: '⚡ Quick Run' },
        { type: 'copy', displayText: '📋 Copy ID', copy: 'SUPUN-2026' },
        { type: 'url', displayText: '🌐 Website →', url: 'https://supunofc.site' }
    ]
})

await sock.sendViewOnceVoice(jid, fs.readFileSync('./voice.ogg'))
await sock.sendMessage(jid, { text: 'Secret one-time message', viewOnce: true })

// 4. Parse incoming button / list / CTA / nativeFlow replies uniformly
const interactiveReply = getInteractiveResponse(incomingMsg)
const btn = getButtonReplyInfo(incomingMsg)
const lst = getListReplyInfo(incomingMsg)
const cta = getCtaReplyInfo(incomingMsg)

// 5. Chat Management & App/Chat Theme helpers
await sock.pinChat(jid, true)
await sock.archiveChat(jid, true)
await sock.muteChat(jid, Date.now() + 3600_000)
await sock.setAppTheme('dark')
await sock.setChatTheme(jid, '34')
await sock.setChatWallpaper(jid, 12, { doodle: true })
await sock.setChatWallpaperFromImage(jid, fs.readFileSync('./wallpaper.jpg'))
```

### Polls, Photo Polls, Timed Polls, Quiz & Pagination

```javascript
// Standard Poll (Group / Chat)
const pollMsg = await sock.sendPoll(groupJid, 'Choose your favorite stack:', ['Node.js', 'TypeScript', 'Rust'], {
    selectableCount: 1
})

// Cast & Remove Poll Vote (encrypted PollUpdateMessage)
await sock.votePoll(pollMsg, ['TypeScript'])
await sock.removePollVote(pollMsg)

// Check Poll Vote Count
const counts = sock.getPollVoteCount(pollMsg)
console.log('Total votes:', counts.totalVotes, counts.options)

// Timed Poll (auto-closes & summarizes results)
const timed = await sock.sendTimedPoll(jid, 'Pizza or Tacos?', ['Pizza', 'Tacos'], {
    closeAfter: '2m',
    selectableCount: 1,
    showVoters: true
})

// Image Poll
await sock.sendImagePoll(jid, {
    name: 'Choose your favorite',
    selectableCount: 1,
    options: [
        { text: 'Option A', image: { url: 'https://example.com/a.jpg' } },
        { text: 'Option B', image: { url: 'https://example.com/b.jpg' } }
    ]
})

// Quiz Poll
const quiz = await sock.sendQuiz(jid, 'Capital of Sri Lanka?', ['Colombo', 'Sri Jayawardenepura Kotte', 'Kandy'], 1)
const quizResult = sock.getQuizResult(quiz.key)

// Paginated Messages (◀ Prev / Next ▶)
await sock.paginate(msg, items, {
    title: '📋 Results',
    perPage: 5,
    prevText: '◀ Prev',
    nextText: 'Next ▶',
    who: 'sender',
    format: (item, index) => `${index + 1}. ${item}`
})
```

### Albums & Paired Image+Video

```javascript
await sock.sendAlbum(jid, [
    { image: { url: 'https://example.com/1.jpg' }, caption: 'Photo 1' },
    { image: { url: 'https://example.com/2.jpg' }, caption: 'Photo 2' },
    { video: { url: 'https://example.com/3.mp4' }, caption: 'Clip 3' }
])

await sock.sendMessage(jid, {
    imgvid: true,
    image: { url: './photo.jpg' },
    video: { url: './clip.mp4' },
    caption: 'Paired image + video'
})
```

### Location, Contacts, Sticker Packs & Songs

```javascript
// Live Location & Static Location
await sock.sendLiveLocation(jid, {
    degreesLatitude: 6.9271,
    degreesLongitude: 79.8612,
    caption: '📍 Live from Colombo',
    durationSeconds: 900
})

// vCard Contact
const vcard = 'BEGIN:VCARD\nVERSION:3.0\nFN:Mr. Supun Fernando\nTEL;type=CELL;waid=94712345678:+94 71 234 5678\nEND:VCARD'
await sock.sendMessage(jid, { contacts: { displayName: 'Mr. Supun Fernando', contacts: [{ vcard }] } })

// Sticker Pack & Song
await sock.sendMessage(jid, {
    stickerPack: {
        name: 'Supun Stickers',
        publisher: 'Mr. Supun Fernando',
        description: 'supunfernando-baileys',
        cover: { url: './cover.png' },
        stickers: [
            { data: { url: './s1.webp' }, emojis: ['🔥'] },
            { data: { url: './s2.webp' }, emojis: ['💜'] }
        ]
    }
})
```

### Rich Link Cards, External Ad Reply & Split Payments

```javascript
import { SplitPaymentStatus, ReminderFrequency } from 'supunfernando-baileys'

await sock.sendMessage(jid, {
    text: 'supunfernando-baileys',
    externalAdReply: {
        title: 'supunfernando-baileys',
        body: 'Zero-Dep WhatsApp Multi-Device Engine',
        thumbnail: fs.readFileSync('./cover.jpg'),
        url: 'https://supunofc.site',
        largeThumbnail: true
    }
})

await sock.sendMessage(jid, {
    splitPayment: {
        splitId: 'dinner-01',
        total: 15000,
        currency: 'LKR',
        description: 'Team Dinner',
        requesterJid: '94712345678@s.whatsapp.net',
        participants: [
            { jid: '94711111111@s.whatsapp.net', amount: 7500 },
            { jid: '94722222222@s.whatsapp.net', amount: 7500, status: SplitPaymentStatus.PAID }
        ]
    }
})
```

---

## 🎨 MessageBuilder v4.7 (`MB`)

All 5 builders (`Button`, `ButtonV2`, `Carousel`, `AIRich`, `Toolkit`) plus all section/item helpers, enums, and validators are exported directly under `MB`:

### Buttons, Native Flow & Carousels

```javascript
import { MB } from 'supunfernando-baileys'

// 1. Native Flow Interactive Buttons
await new MB.Button(sock)
    .setImage('https://example.com/banner.jpg')
    .setTitle('Mr. Supun Fernando Menu')
    .setBody('Choose an action below:')
    .setFooter('supunfernando-baileys')
    .addReply('Ping', 'ping')
    .addUrl('Website', 'https://supunofc.site')
    .addCopy('Copy Code', 'SUPUN2026')
    .send(jid)

// 2. Single-Select Menu
await new MB.Button(sock)
    .setTitle('Service Menu')
    .setBody('Select a category:')
    .setFooter('supunfernando-baileys')
    .addSelection('Open Menu')
    .makeSection('Main')
    .makeRow('', 'Profile', 'Open your profile', 'profile')
    .makeRow('', 'Settings', 'Configure preferences', 'settings')
    .send(jid)

// 3. ButtonV2 (Classic Simple Buttons)
await new MB.ButtonV2(sock)
    .setTitle('Quick Actions')
    .setBody('Pick an option:')
    .setFooter('supunfernando-baileys')
    .addButton('Menu', 'menu')
    .addButton('Status', 'status')
    .send(jid)

// 4. Multi-Card Carousel
const card1 = await new MB.Button(sock)
    .setImage('https://example.com/card1.jpg')
    .setBody('Card 1')
    .addReply('Select', 'card_1')
    .toCard()

await new MB.Carousel(sock)
    .setBody('Swipe cards to browse:')
    .setFooter('supunfernando-baileys')
    .addCard([card1])
    .send(jid)
```

### AIRich, A2UI Cards & HTML Mini Apps

```javascript
import { MB, checkHtmlApp } from 'supunfernando-baileys'

// AIRich message with text, syntax-highlighted code, table, and suggestions
const rich = new MB.AIRich(sock)
    .setTitle('Supun AI Assistant')
    .setFooter('Powered by AIRich')
    .addText('Hello! Here is your rich diagnostic report:')
    .addCode('javascript', `console.log('Hello from supunfernando-baileys')`)
    .addTable([
        ['Module', 'Status'],
        ['CommandEngine', 'O(1) Ready'],
        ['Button / Carousel', 'Ready'],
        ['VoIP WASM', 'Ready'],
        ['Private Relay', 'Ready']
    ])
    .addSuggest(['Main Menu', 'Check Health', 'Support'])

await rich.send(jid)

// Built-in sock.aiRich(), Meta AI Code Card (</> code + View code + Copy/Share/Like/Unlike) & HTML Mini App shortcuts:
await sock.sendMetaAiCode(jid, {
    title: 'Supun AI',
    blocks: [
        { type: 'code', language: 'text', code: 'Samaharu hithuwa Supun MD iwara kiyala.\nEth apahu awa V5 ekka!' },
        { type: 'text', text: '4. Video Ekata Kiyanna Puluwan Widiya' },
        { type: 'code', language: 'text', code: '"Yaluwe, godak kalekata passe mama apahu Supun MD V5 ekka loku comeback ekak denawa..."' }
    ],
    feedbackButtons: true // optional explicit Copy, Share, Like, Unlike buttons (native bar is auto-enabled in private chats)
})
await sock.sendBotFeedback(jid, msg.key, 'like') // 'like' | 'unlike' | 'positive' | 'negative'

// Normal message with bottom Copy / Share / Like / Unlike action bar:
await sock.sendAiActionMessage(jid, 'Hello! Normal message with Copy, Share, Like & Unlike bar.')
await sock.sendMessage(jid, { text: 'Via sendMessage shortcut', aiActions: true })

await sock.sendRichMessage(jid, { text: 'Quick AI Rich message', suggestions: ['Help', 'Status'] })
await sock.sendCodeBlock(jid, 'const x = 42;', msg, { language: 'javascript', title: 'Snippet' })
await sock.sendTable(jid, 'Summary', ['Item', 'Value'], [['Version', '0.0.18']])

const report = checkHtmlApp('<h1>Hello</h1>')
if (report.ok) {
    await sock.sendRichHtml(jid, { title: 'Mini App', html: '<h1>Supun Baileys</h1>' })
}
```

---

## 📦 CFC-CCH v2.0.0 (`cfc`)

Integrated local, API-free group history bundle builder:

```javascript
import { cfc } from 'supunfernando-baileys'

const history = cfc(sock).builder()
const message = history.addText('Hello from CFC bundle', {
    participant: '94712345678@s.whatsapp.net',
    timestamp: Math.floor(Date.now() / 1000),
    fromMe: false,
    pushName: 'Member'
})
history.addReaction(message, '👍', { participant: '94712345678@s.whatsapp.net' })

const result = await history.send('120363000000000000@g.us', '94712345678@s.whatsapp.net')
```

---

## 🕶️ Private Relay (`sPR` / `sendPrivateRelay`)

Send group messages readable **only** by specific participants (`mode: 'include'`) or hidden from specific participants (`mode: 'exclude'`):

```javascript
await sock.sendPrivateRelay(groupJid, {
    text: '🔒 Secret message just for you!'
}, {
    mode: 'include',
    target: [senderJid],
    quoted: msg
})

await sock.resetGroupSenderKey(groupJid)
```

---

## 🖼️ WhatsApp Web Screenshot (`sock.wweb`)

Capture live chat or home screenshots via `web.whatsapp.com` using Puppeteer (`pnpm add puppeteer`):

```javascript
import puppeteer from 'puppeteer'

sock.wweb.usePuppeteer(puppeteer)
const pngBuffer = await sock.wweb.screenshotChat(chatJid, { name: 'Supun Chat' })
await sock.sendMessage(chatJid, { image: pngBuffer, caption: '📸 Chat Screenshot' })
```

---

## 📢 Status, Status Stickers & Group Status

```javascript
import {
    StatusFont,
    StatusLinkType,
    locationSticker,
    channelSticker,
    linkSticker,
    musicSticker,
    makeStatusAudienceMetadata
} from 'supunfernando-baileys'

// 1. Styled Text / Media / Voice Status
await sock.sendStatus({
    text: '🚀 supunfernando-baileys!',
    backgroundColor: '#1e293b',
    textColor: '#ffffff',
    font: StatusFont.BEBAS_NEUE
}, statusJidList)

// 2. Group Status Story & Close Friends Audience
await sock.sendGroupStatus(groupJid, { text: '📢 Group Status Announcement!', backgroundColor: '#0f172a' })
await sock.sendStatus({ text: 'VIP Circle Only' }, statusJidList, { audience: 'close_friends' })

// 3. Interactive Status Stickers (Location, Link, Channel, Music)
await sock.sendMessage('status@broadcast', {
    image: { url: './story.jpg' },
    caption: 'Weekend Story',
    statusStickers: [
        locationSticker({ latitude: 6.9271, longitude: 79.8612, name: 'Colombo, Sri Lanka' }),
        linkSticker({ url: 'https://supunofc.site', title: 'Visit Website', linkType: StatusLinkType.RASTERIZED_LINK_FULL_URL })
    ],
    statusAudience: makeStatusAudienceMetadata({ listName: 'VIP Circle', listEmoji: '💜' })
}, { statusJidList })

// 4. Queue-based autoStatus, Sticker Reactions & Sticker Audio
const statusSock = makeWASocket({
    auth: state,
    autoStatus: { view: true, react: true, emojis: ['💚', '🔥', '❤️'], delayRangeMs: [300, 900], concurrency: 3 },
    stickerAutoReact: false,
    stickerReactions: [fs.readFileSync('./sticker.webp')]
})
await sock.markStatusSeen(statusMsg.key)
await sock.reactStatus(statusMsg.key, '🔥')
await sock.muteStatus('94712345678@s.whatsapp.net')
await sock.unmuteStatus('94712345678@s.whatsapp.net')
await sock.reactWithSticker(incomingMsg.key, fs.readFileSync('./sticker.webp'))
await sock.sendStickerAudio(jid, {
    image: fs.readFileSync('./image.png'),
    audio: fs.readFileSync('./voice.mp3'),
    packname: 'SupunFernando-Baileys',
    author: 'Mr. Supun Fernando',
    emojis: ['🔊']
})
```

---

## 👥 Group Management, Group Theme, Admin Labels & Business

```javascript
// 1. Groups & Communities
const group = await sock.groupCreate('Supun Group', ['94712345678@s.whatsapp.net'])
const meta = await sock.groupMetadata(group.id)
await sock.groupParticipantsAdd(group.id, ['94712345678@s.whatsapp.net'])
await sock.groupParticipantsPromote(group.id, ['94712345678@s.whatsapp.net'])
await sock.groupUpdateSubject(group.id, 'Supun Official Group')
await sock.updateMemberLabel(group.id, 'VIP Member')
const community = await sock.communityCreate('Supun Community', 'Official community')
await sock.communityLinkGroup(community.id, group.id)

// 2. Group Theme (Color / Custom Image / Reset)
await sock.groupTheme(groupJid, { type: 'color', color: 'biru', noDoodle: true })
await sock.groupTheme(groupJid, { type: 'image', image: 'https://example.com/wallpaper.jpg', dimLevel: 0.15 })
await sock.groupTheme(groupJid, { type: 'reset' })

// 3. Group Admin Labels (Auto-detect & label admin messages)
const adminInfo = await sock.isGroupAdmin(groupJid, '94712345678@s.whatsapp.net')
await sock.labelAdminMessage(groupJid, msg.key.id, { participant: msg.key.participant })
await sock.labelAdminChat(groupJid)
await sock.syncGroupAdminMemberLabel(groupJid, { memberLabelText: 'Admin' })
sock.ev.on('group.admin-message', ({ groupJid: g, senderJid, role }) => console.log(`Admin (${role}) ${senderJid} in ${g}`))

// 4. Business Short Link (wa.me/message & Pre-filled text)
const shortLink = await sock.getBusinessShortLink()
await sock.createBusinessShortLink({ message: "Hello! I'm interested in your services.", enabled: true })
await sock.updateBusinessShortLinkMessage('Hi! Please send your catalog.', true)
const quickLink = sock.buildShortLink('94712345678', 'Hello!')
await sock.revokeBusinessShortLink()

// 5. WhatsApp & Business Chat Lists (Custom Lists, Presets & Favorites)
const vipList = await sock.createList('VIP Customers', { color: 2, chatIds: [jid] })
await sock.addChatToList(vipList.id, '94771234567@s.whatsapp.net')
await sock.removeChatFromList(vipList.id, '94771234567@s.whatsapp.net')
await sock.togglePresetList('unread', true)
await sock.setFavorites(['94712345678@s.whatsapp.net'])

// 6. WhatsApp Business AI Agent & Human Handoff
const aiSock = makeWASocket({
    auth: state,
    businessAiAgent: {
        enabled: true,
        name: 'Supun Store AI',
        handoffKeywords: ['human', 'agent', 'support'],
        handler: async ({ text, agent }) => `(${agent.name}) You asked: ${text}`
    }
})
await aiSock.handoffChatToHuman('94712345678@s.whatsapp.net', { reason: 'vip-request' })
await aiSock.resumeChatAi('94712345678@s.whatsapp.net')
const aiChats = aiSock.getAiAgentChats()
```

---

## 📰 Newsletters (Channels) & Channel Status

```javascript
// 1. Create, Follow, Search, Directory, Admin & Settings
const ch = await sock.channelCreate('Supun Updates', 'Official channel')
await sock.channelFollow('120363000000000000@newsletter')
await sock.sendChannelMessage('120363000000000000@newsletter', 'Hello subscribers!')
const dir = await sock.newsletterDirectoryList({ limit: 20 })
const found = await sock.newsletterDirectorySearch('tech', { limit: 20 })
await sock.newsletterReactMessage(channelJid, serverId, '🔥')
await sock.newsletterSendPollVote(channelJid, pollServerId, ['Option 1'])
const voters = await sock.newsletterPollVoters(channelJid, pollServerId)
await sock.newsletterPinMessages(channelJid, serverId)
await sock.pinChannel(channelJid)

// Channel Admin, Owner, Settings, AI/Partnership Labels & Question Responses
await sock.newsletterAdminPromote(channelJid, userJid)
await sock.channelDemote(channelJid, userJid)
await sock.channelChangeOwner(channelJid, newOwnerJid)
const adminCount = await sock.channelAdminCount(channelJid)
const pendingInvites = await sock.newsletterPendingAdminInvites(channelJid)
const caps = await sock.newsletterAdminCapabilities(channelJid)
await sock.newsletterUpdateUserSetting(channelJid, 'ADMIN_NOTIFICATIONS', true)
await sock.newsletterLabelAiContent(channelJid, serverId)
await sock.newsletterLabelPaidPartnership(channelJid, serverId)
const qResponses = await sock.newsletterQuestionResponses(channelJid, serverId)
await sock.newsletterQuestionResponseState(channelJid, serverId, responseServerId, 'APPROVED')

// 2. Star / Unstar Newsletter Messages
await sock.newsletterStarMessage(channelJid, msg.key.id)
await sock.newsletterUnstarMessage(channelJid, msg.key.id)
await sock.newsletter.starMessage(channelJid, msg.key)
await sock.newsletter.unstarMessage(channelJid, msg.key)

// 3. Newsletter Status Stories & Theme
const posted = await sock.sendNewsletterStatus(channelJid, { image: { url: './poster.jpg' }, caption: 'New release!' })
if (posted.newsletterStatusServerId) {
    await sock.sendNewsletterStatusReaction(channelJid, posted.newsletterStatusServerId, '❤️')
}
const statuses = await sock.getNewsletterStatuses(channelJid, { count: 10 })
await sock.newsletterTheme(channelJid, { type: 'color', color: 'blue', bubble: 'Royal-Blue@Minimal' })
await sock.newsletterTheme(channelJid, { type: 'image', image: './wallpaper.jpg', bubble: 'Pink@Minimal', dimLevel: 0.2 })
```

---

## 📞 VoIP Audio, Video, Screen-Share & Recorder

```javascript
import { Voip, makeVoipClient, makeCallEngine } from 'supunfernando-baileys'

// 1. High-level Call Engine (Audio / Video / Auto-downgrade)
const calls = makeCallEngine(sock, { ffmpegPath: 'ffmpeg', ffprobePath: 'ffprobe', maxConcurrentCalls: 4 })
const handle = await calls.call('94712345678', './song.mp3', undefined, { autoEndCall: true, loop: false, autoDowngrade: true })

// 2. Voip Instance, Call Recorder & Mid-Call Controls
const voip = new Voip(sock)
await voip.listen()

const call = await voip.call('94712345678', './song.mp3')
call.record({ dir: './recordings' })
voip.setMuted(call.callId, false)
await voip.setVideoEnabled(call.callId, true)
await call.stopAndSendRecording({ sock, targetJid: '94712345678@s.whatsapp.net' })

// 3. VoIP Client (Playlists, Screen-Share & Group Calls)
const voipClient = await makeVoipClient(sock)
const vCall = await voipClient.call('94712345678', { playlist: ['./intro.mp3', './song.mp3'], video: true, videoPlaylist: ['./clip.mp4'] })
// vCall.startScreenShare() / vCall.stopScreenShare() / vCall.end()
// await voipClient.callGroup(groupJid, { playlist: ['./audio.mp3'] })

// 4. Auto Call Answer & Controller
const autoSock = makeWASocket({
    auth: state,
    autoCallAnswer: {
        mode: 'both',           // 'both' | 'audio' | 'video' | 'reject' | 'ignore'
        answerDelaySec: 2,
        maxCallDurationSec: 180,
        autoRecord: true,
        audioSource: './welcome.mp3',
        blocklist: ['94770000000']
    }
})
await sock.enableAutoCallAnswer({ mode: 'audio', audioSource: './greeting.mp3' })
sock.disableAutoCallAnswer()
```

---

## 🎤 Voice Recognition (`voiceRecognition`)

```javascript
const sock = makeWASocket({
    auth: state,
    voiceRecognition: {
        enabled: true,
        pttOnly: true,
        wakePhrases: ['hey supun', 'bot'],
        transcribe: async ({ buffer, mimetype }) => await myWhisperTranscribe(buffer, mimetype)
    }
})

sock.ev.on('voice.command', async ({ chatJid, commandText, message }) => {
    await sock.sendMessage(chatJid, { text: `🎤 Command heard: ${commandText}` }, { quoted: message })
})
```

---

## 🆔 Username, Profile, Privacy & Business

```javascript
await sock.checkUsernameAvailability('supunfernando')
await sock.setUsername('supunfernando')
await sock.setUsernamePin('1234')
await sock.updateProfileName('Mr. Supun Fernando')
await sock.updateTextStatus('Building supunfernando-baileys 🚀', { emoji: '⚡' })
const about = await sock.fetchAbout(jid)
const health = await sock.checkAccountHealth(jid)
await sock.blockContact(jid)
await sock.unblockContact(jid)
await sock.markChatRead(jid)
await sock.setSilenceUnknownCallers(true)
await sock.reportSpam(jid, { flow: 'one_on_one' })
```

---

## ⏰ Scheduled Messages & Modern WA Message API

Supports WhatsApp's native **Scheduled Messages** (10 minutes to 14 days for chats/groups, 10 minutes to 30 days for newsletters; text, links, and up to 1 image/video attachment):

```javascript
import {
    encodeScheduledMessage,
    buildScheduledMsgMetaNode,
    isScheduledTimeValid,
    parseScheduleTimestamp,
    makeQuestionMessage,
    makeCommentMessage,
    makeEventInviteMessage
} from 'supunfernando-baileys'

// 1. High-level Schedule & Unschedule API
const scheduled = await sock.scheduleMessage(jid, { text: '⏰ Scheduled reminder!' }, '30m')
// Or pass scheduledAt directly in sendMessage (Date, unix s/ms, ISO string, or '2h' / '3d'):
const mediaSched = await sock.sendMessage(groupJid, {
    image: { url: './flyer.jpg' },
    caption: 'Meeting starts soon!',
    scheduledAt: new Date(Date.now() + 3600_000)
})

// Cancel / Unschedule before delivery:
await sock.unscheduleMessage(jid, scheduled.key, scheduled.revealKeyId)

// 2. Low-level Scheduled Message helpers
const at = parseScheduleTimestamp('1h')
if (isScheduledTimeValid(at)) {
    const enc = encodeScheduledMessage({ conversation: 'Low-level scheduled message!' })
    const meta = buildScheduledMsgMetaNode({
        scheduledTimestampS: at,
        revealKeyId: enc.revealKeyId,
        revealKey: enc.revealKey
    })
    await sock.relayMessage(jid, enc.message, {
        messageId: sock.generateMessageTag(),
        additionalNodes: [meta]
    })
}

// 3. Group Events, RSVP & Modern WA Message helpers
const eventMsg = await sock.sendEvent(groupJid, {
    name: 'Developer Meetup',
    description: 'Monthly community sync',
    startDate: new Date(Date.now() + 86400_000),
    call: 'video',
    extraGuestsAllowed: true
})
await sock.sendEventResponse(eventMsg, 'GOING') // 'GOING' | 'NOT_GOING' | 'MAYBE'
const rsvps = sock.getEventResponses(eventMsg)

await sock.sendMessage(jid, {
    eventInvite: {
        eventId: 'supun-event-001',
        eventTitle: 'Developer Meetup',
        startTime: new Date(Date.now() + 86400000)
    }
})
const qMsg = makeQuestionMessage({ question: 'How can we help?' })
const cMsg = makeCommentMessage({ text: 'Great post!' })
```

---

## 🛡️ Account Health, Anti-Ban & Low-Latency Tuning

```javascript
import makeWASocket, { checkStatusWA, filterOptInRecipients } from 'supunfernando-baileys'

// 1. Ultra-Low-Latency & Built-in Antiban Configuration
const fastSock = makeWASocket({
    auth: state,
    performanceMode: 'ultra-low-latency', // 'balanced' | 'high' | 'low-memory' | 'nano' | 'ultra-low-latency'
    antiban: true,                        // set false to disable rate-limit wrapper
    scamAlert: { enabled: true, threshold: 40, onlyUnknown: true }
})

// 2. Pre-flight Ban & Official-App Checker
const status = await checkStatusWA('+94712345678')

// 3. Account reachout timelock, scam analyzer & opt-in targeting
const lock = await sock.fetchAccountReachoutTimelock()
const cap = await sock.fetchNewChatMessageCap()
const scam = sock.analyzeScam('Verify your WhatsApp OTP now at http://wa-verify.xyz')
const optInList = filterOptInRecipients(contacts, ['vip'])

sock.ev.on('scam.alert', (alert) => console.log(`⚠️ Scam Alert (${alert.riskLevel}):`, alert.reasons))

// 4. Scheduled Calls + Google/Outlook Calendar Links & .ics File
const scheduled = await sock.createScheduledCall(jid, {
    name: 'Team Sync',
    description: 'Weekly video call',
    startDate: new Date(Date.now() + 3600_000),
    callType: 'video',
    extraGuestsAllowed: true
})
console.log(scheduled.callLink, scheduled.googleCalendarUrl, scheduled.outlookCalendarUrl)
await sock.sendMessage(jid, {
    document: Buffer.from(scheduled.icsContent, 'utf8'),
    mimetype: 'text/calendar',
    fileName: 'meeting.ics'
})
```

---

## 🌐 Community & Support

<div align="center">

<table>
<tr>
<td align="center">
<a href="https://supunofc.site">
🌐<br/><b>Website</b><br/>supunofc.site
</a>
</td>
<td align="center">
<a href="https://whatsapp.com/channel/0029Vb76Ri8JkK7GrUmDbp1x">
💬<br/><b>WhatsApp Channel</b><br/>Join Channel
</a>
</td>
<td align="center">
<a href="https://www.youtube.com/@darkshadow_zap">
▶️<br/><b>YouTube</b><br/>@darkshadow_zap
</a>
</td>
</tr>
</table>

**Developer:** Mr. Supun Fernando (`itz-me-supunfernando`)  
Made with ❤️ in Sri Lanka 🇱🇰

</div>

---

## 📄 License

This project is licensed under the **Apache-2.0 License** — see the [LICENSE](LICENSE) file for details.  
Copyright © 2026 **Mr. Supun Fernando**. All rights reserved.
