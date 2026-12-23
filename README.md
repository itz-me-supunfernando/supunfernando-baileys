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
  <img src="https://img.shields.io/badge/version-0.0.20-25D366?style=flat-square" />
  <img src="https://img.shields.io/badge/module-ESM-303846?style=flat-square" />
  <img src="https://img.shields.io/badge/dependencies-0%20runtime-7c3aed?style=flat-square" />
  <img src="https://img.shields.io/badge/maintained%20by-Mr.%20Supun%20Fernando-black?style=flat-square" />
  <img src="https://img.shields.io/badge/GitHub-itz--me--supunfernando-181717?style=flat-square&logo=github" />
</p>

**Next-generation, zero-runtime-dependency, all-in-one WhatsApp Multi-Device automation engine — no browser required for core messaging.**  
Click any section below to **Show / Hide** code examples and API details.

</div>

---

## ✨ Feature Overview

| Category | Included Capabilities |
|---|---|
| **Zero-Dep Core & Speed** | Built-in `Foundation/` (`boom`, `cache`, `logger`, `performance`, `antiban`), `performanceMode: 'ultra-low-latency'` / `'nano'` / `'low-memory'` |
| **CommandEngine** | Built-in O(1) command router (`sock.cmd`, `sock.commands`, `sock.cases`, `sock.match`, `sock.loadPlugins`, `CommandBuilder`) |
| **Connection & Auth** | Multi-Device WebSocket, QR & 8-char custom pairing codes, built-in `autoReconnect`, `waitForConnection`, `getConnectionHealth`, `ping`, HUD Connect Banner |
| **Session Storage** | Multi-file, Single-file, SQLite (`node:sqlite` or `better-sqlite3`), PostgreSQL, MySQL, MongoDB, Redis, NekoDB, Keyv, Cache-Manager, In-Memory Store |
| **Messaging & Polls** | Text, media, albums, live location, `sendPoll`, `votePoll`, `removePollVote`, `getPollVoteCount`, `sendTimedPoll`, `sendImagePoll`, `sendQuiz`, `paginate` |
| **Meta AI & Buttons** | `sendMetaAiCode` (`</>` code cards), `sendAiActionMessage` (Copy/Share/Like/Unlike bar), `sendBotFeedback`, `MB` v4.7 (`Button`, `ButtonV2`, `Carousel`, `AIRich`), `sendVipDock` |
| **Status & Stickers** | Styled statuses, `reshareStatus`, `muteStatus`/`unmuteStatus`, `enableStatusNotifications`/`disableStatusNotifications`, status stickers, `sendGroupStatus`, `autoStatus`, `sendStickerAudio`, `stickerAutoReact` |
| **Groups, Chat & Business** | Full group admin, `groupTheme`, `groupAdminLabel`, `chatLists`, `businessShortLink`, `businessAiAgent`, `setAppTheme`, `setChatWallpaper`, `checkAccountHealth`, communities |
| **Channels (Newsletters)** | Full `newsletter*` + `channel*` APIs, `newsletterTheme`, directory, admin promote/demote/owner, `newsletterQuestionResponses`, `newsletterPollVoters`, `newsletterPinMessages`, `newsletterStarMessage`, Channel Status Stories |
| **VoIP & Voice** | Built-in WebAssembly + WebRTC VoIP (`Voip`, `makeVoipClient`, `makeCallEngine`, `CallRecorder`, `autoCallAnswer`), `voiceRecognition` |
| **Schedule, Events & Security** | `scheduleMessage`/`unscheduleMessage`, `sendEvent`/`sendEventResponse`/`getEventResponses`, `cfc`, `sPR`, `sock.wweb`, `scamAlert`, `createScheduledCall`, `checkStatusWA` |

> ⚡ **Node.js ≥ 20 is required.** This package is **ESM-first** (`"type": "module"`).  
> ⚠️ **Disclaimer:** Unofficial WhatsApp Web API library. Use responsibly and follow WhatsApp's Terms of Service.

---

<details open>
<summary><h2>📦 1. Installation & Imports</h2></summary>

```bash
# Using pnpm (Recommended)
pnpm add supunfernando-baileys

# Using npm
npm install supunfernando-baileys
```

```javascript
import makeWASocket, {
    makeWASocketWithLatestVersion,
    makeReconnectableSocket,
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

</details>

---

<details>
<summary><h2>⚡ 2. CommandEngine (O(1) Built-in Router)</h2></summary>

Register prefix commands, regex matchers, cooldowns, and hot-reloadable plugin folders directly on `sock`:

```javascript
sock.cmd('ping', {
    aliases: ['p'],
    cooldown: '3s',
    desc: 'Check bot latency',
    run: async (ctx) => ctx.reply('Pong! ⚡')
})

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

sock.match(/^hello/i, async (ctx) => ctx.reply('Hi there! 👋'))
sock.cases({
    hi: async (ctx) => ctx.reply('Hey!'),
    bye: async (ctx) => ctx.reply('Goodbye!')
})
sock.extendContext({ ownerName: 'Mr. Supun Fernando' })
sock.setCommandTheme({ prefix: '!' })
sock.onCommand(({ command, sender }) => console.log(`Executed ${command} by ${sender}`))
await sock.loadPlugins('./plugins')
await sock.reloadCommands()
```

</details>

---

<details>
<summary><h2>🔑 3. Authentication, Reconnect, Pairing Code & Connect Banner</h2></summary>

### Basic Connection & Auto-Reconnect
```javascript
import { makeWASocketWithLatestVersion, useMultiFileAuthState } from 'supunfernando-baileys'
import pino from 'pino'

const { state, saveCreds } = await useMultiFileAuthState('./session')

const sock = await makeWASocketWithLatestVersion({
    auth: state,
    logger: pino({ level: 'silent' }),
    performanceMode: 'ultra-low-latency',
    autoReconnect: true,
    reconnectInitialDelayMs: 1000,
    reconnectMaxDelayMs: 30000,
    maxReconnectAttempts: Infinity,
    jidAliases: { owner: '94712345678' }
})

sock.ev.on('creds.update', saveCreds)
sock.onConnected(() => console.log('✅ Connected:', sock.getConnectionHealth()))
await sock.waitForConnection()
await sock.ping()
```

### Pairing Code Authentication (with 8-char Custom Code)
```javascript
import makeWASocket, { useMultiFileAuthState, delay, getLiveWaWebVersion } from 'supunfernando-baileys'

const { state, saveCreds } = await useMultiFileAuthState('./session')
const sock = makeWASocket({ auth: state, fetchLiveWaWebVersion: true })

if (!sock.authState.creds.registered) {
    await delay(3000)
    const code = await sock.requestPairingCode('94712345678', 'SUPUN001')
    console.log('🔑 Pairing Code:', code)
}
sock.ev.on('creds.update', saveCreds)
```

### Suppress Terminal HUD Banner
```javascript
const sock = makeWASocket({ auth: state, disableConnectBanner: true })
// Or via env: SUPUN_NO_BANNER=1
```

</details>

---

<details>
<summary><h2>⚙️ 4. Configuration Options</h2></summary>

| Option | Default | Description |
|---|---|---|
| `auth` | — | **Required.** Auth state (`creds` and `keys`) |
| `logger` | Pino | Any Pino-compatible logger |
| `version` | Bundled WA Web rev | Protocol version tuple `[major, minor, patch]` |
| `browser` | `['Mac OS', 'Safari', '18.4.1']` | Client browser label (`Browsers.*`) |
| `performanceMode` | `'balanced'` | `'balanced'`, `'high'`, `'low-memory'`, `'nano'`, `'ultra-low-latency'` |
| `antiban` | `true` | Built-in anti-ban rate-limit wrapper (`false` to disable) |
| `autoReconnect` | `false` | Exponential backoff auto-reconnect (`makeReconnectableSocket`) |
| `autoUpdateWaWebVersion` | `false` | Auto-fetch live WA Web version on startup |
| `autoAndroidIdentity` | `false` | Pair as browser, reconnect as Android Phone |
| `autoStatus` | `undefined` | Queue-based auto status view/react |
| `autoCallAnswer` | `undefined` | Auto-answer/record incoming VoIP calls |
| `viewOnceCache` | `false` | Capture incoming view-once media (`sock.getViewOnce`) |
| `scamAlert` | `undefined` | On-device scam detection (`scam.alert` event) |
| `groupAdminLabel` | `undefined` | Auto-label group admin messages |
| `businessAiAgent` | `undefined` | Pluggable WhatsApp Business AI Agent with handoff |
| `voiceRecognition` | `undefined` | Voice note transcription & wake-phrase commands |
| `jidAliases` | `{}` | Alias map (`sock.resolveJid`) |
| `disableConnectBanner` | `false` | Hide startup HUD banner |

</details>

---

<details>
<summary><h2>🗄️ 5. Multi-Database Auth States & Store</h2></summary>

```javascript
import makeWASocket, {
    useMultiFileAuthState,
    useSingleFileAuthState,
    useSqliteAuthState,
    useKeyvAuthState,
    makeCacheManagerAuthState,
    usePostgresAuthState,
    useMySQLAuthState,
    useMongoAuthState,
    useRedisAuthState,
    useNekoDBAuth,
    makeCacheableSignalKeyStore,
    makeInMemoryStore
} from 'supunfernando-baileys'

// Multi-File / Single-File / Zero-dep SQLite
const multi = await useMultiFileAuthState('./session')
const single = await useSingleFileAuthState('./session.json')
const sqlite = await useSqliteAuthState('./session.db')

// External DBs (install corresponding driver: pg, mysql2, mongodb, ioredis, keyv)
const pgAuth = await usePostgresAuthState({ connectionString: 'postgres://user:pass@localhost:5432/bot', session: 'main' })
const mysqlAuth = await useMySQLAuthState({ uri: 'mysql://user:pass@localhost:3306/bot', session: 'main' })
const mongoAuth = await useMongoAuthState({ uri: 'mongodb://localhost:27017', dbName: 'bot', session: 'main' })
const redisAuth = await useRedisAuthState({ uri: 'redis://localhost:6379', session: 'main' })
const keyvAuth = await useKeyvAuthState({ creds: 'mongodb://localhost:27017/baileys', default: 'redis://localhost:6379' })
const nekoAuth = await useNekoDBAuth(db, 'baileys_supunfernando_auth')

// In-Memory Store
const store = makeInMemoryStore({})
store.readFromFile('./store.json')
setInterval(() => store.writeToFile('./store.json'), 10_000)
```

</details>

---

<details>
<summary><h2>📡 6. Event Handling, LID / PN Addressing & View-Once</h2></summary>

```javascript
import { normalizeMessageContent, downloadMediaMessage } from 'supunfernando-baileys'

sock.ev.on('messages.upsert', async ({ messages }) => {
    for (const msg of messages) {
        if (!msg.message) continue
        const jid = msg.key.remoteJid
        const sender = msg.key.participantAlt || msg.key.participant || msg.key.remoteJidAlt || jid
        const content = normalizeMessageContent(msg.message)
        const text = content?.conversation || content?.extendedTextMessage?.text || ''
        if (text === '!ping') await sock.sendMessage(jid, { text: 'Pong! 🏓' }, { quoted: msg })
    }
})

// LID <-> PN resolution, aliases & device checks
const resolved = await sock.findUserId('94712345678@s.whatsapp.net')
sock.setJidAlias('support', '+94 71 234 5678')
const check = await sock.checkNumber('+94712345678')
const devices = await sock.getLinkedDevices()

// View-Once capture & download
sock.onViewOnceMessage((info) => console.log('View-once:', info))
const viewOnceBuf = await sock.downloadViewOnce(msg, 'buffer')
const cached = sock.getViewOnce(quotedMsgId)
```

</details>

---

<details>
<summary><h2>✉️ 7. Messaging, Media, Albums, Location, Contacts & Stickers</h2></summary>

```javascript
import fs from 'fs'
import { proto, SplitPaymentStatus } from 'supunfernando-baileys'

// Text, Mentions & Quoted Reply
await sock.sendMessage(jid, { text: 'Hello @94712345678!', mentions: ['94712345678@s.whatsapp.net'] }, { quoted: msg })

// Media (Image, Video, Voice, Document)
await sock.sendMessage(jid, { image: fs.readFileSync('./photo.jpg'), caption: '🖼️ Caption' })
await sock.sendMessage(jid, { video: { url: './video.mp4' }, caption: '🎥 Video' })
await sock.sendMessage(jid, { audio: { url: './voice.ogg' }, mimetype: 'audio/ogg; codecs=opus', ptt: true })
await sock.sendViewOnceVoice(jid, fs.readFileSync('./voice.ogg'))

// Reactions, Edit, Delete, Pin
await sock.sendReaction(jid, msg.key, '🔥')
await sock.removeReaction(jid, msg.key)
await sock.sendMessage(jid, { text: 'Edited text', edit: sent.key })
await sock.sendMessage(jid, { delete: sent.key })
await sock.sendMessage(jid, { pin: msg.key, type: proto.PinInChat.Type.PIN_FOR_24H })

// Albums & Paired Image+Video
await sock.sendAlbum(jid, [
    { image: { url: 'https://example.com/1.jpg' }, caption: 'Photo 1' },
    { video: { url: 'https://example.com/2.mp4' }, caption: 'Clip 2' }
])
await sock.sendMessage(jid, { imgvid: true, image: { url: './p.jpg' }, video: { url: './v.mp4' }, caption: 'Paired' })

// Live Location, Contacts, Sticker Pack, External Ad Reply & Split Payment
await sock.sendLiveLocation(jid, { degreesLatitude: 6.9271, degreesLongitude: 79.8612, caption: '📍 Colombo', durationSeconds: 900 })
await sock.sendFakeContact(jid, 'Hello!', { displayName: 'Mr. Supun Fernando', number: '94712345678' })
await sock.sendMessage(jid, {
    stickerPack: {
        name: 'Supun Pack', publisher: 'Mr. Supun Fernando', cover: { url: './cover.png' },
        stickers: [{ data: { url: './s1.webp' }, emojis: ['🔥'] }]
    }
})
await sock.sendMessage(jid, {
    splitPayment: {
        splitId: 'dinner-01', total: 15000, currency: 'LKR', description: 'Dinner',
        requesterJid: '94712345678@s.whatsapp.net',
        participants: [{ jid: '94711111111@s.whatsapp.net', amount: 7500, status: SplitPaymentStatus.PAID }]
    }
})
```

</details>

---

<details>
<summary><h2>🖱️ 8. Interactive Buttons, VIP Dock, Polls, Quizzes & Pagination</h2></summary>

```javascript
import { getInteractiveResponse, getButtonReplyInfo, getListReplyInfo, getCtaReplyInfo } from 'supunfernando-baileys'

// NativeFlow Interactive Message
await sock.sendMessage(jid, {
    interactive: {
        header: { title: 'Supun Store', subtitle: 'Automation', image: { url: './banner.jpg' } },
        body: 'Choose an action:',
        footer: 'supunfernando-baileys',
        nativeFlow: {
            buttons: [
                { type: 'quick_reply', text: 'Menu', id: 'menu' },
                { type: 'cta_url', text: 'Website', url: 'https://supunofc.site' },
                { type: 'cta_copy', text: 'Copy Code', code: 'SUPUNVIP' },
                { type: 'cta_call', text: 'Call', phoneNumber: '+94712345678' },
                { type: 'send_location', text: 'Location' }
            ]
        }
    }
})

// Classic Buttons, Carousel, Article Card & VIP Dock
await sock.sendButtons(jid, { title: 'Quick Menu', text: 'Choose:', footer: 'Supun', buttons: [{ id: 'b1', text: 'Option 1' }] })
await sock.sendVipDock(jid, {
    image: './banner.jpg', title: 'Control Center', pills: ['🟢 Online', '⚡ v0.0.20'],
    text: 'Select an action:', footer: 'supunfernando-baileys',
    buttons: [{ id: 'run', displayText: '⚡ Run' }, { type: 'copy', displayText: '📋 Copy', copy: 'SUPUN' }]
})

// Parse incoming interactive replies
const reply = getInteractiveResponse(incomingMsg)

// Group / Chat Polls: Create, Vote, Remove Vote & Check Vote Count
const pollMsg = await sock.sendPoll(groupJid, 'Favorite stack?', ['Node.js', 'TypeScript', 'Rust'], { selectableCount: 1 })
await sock.votePoll(pollMsg, ['TypeScript'])
await sock.removePollVote(pollMsg)
const counts = sock.getPollVoteCount(pollMsg)
console.log('Total votes:', counts.totalVotes, counts.options)

// Timed Poll, Image Poll, Quiz & Pagination
await sock.sendTimedPoll(jid, 'Pizza or Tacos?', ['Pizza', 'Tacos'], { closeAfter: '2m', showVoters: true })
await sock.sendImagePoll(jid, { name: 'Pick one', options: [{ text: 'A', image: { url: './a.jpg' } }, { text: 'B', image: { url: './b.jpg' } }] })
const quiz = await sock.sendQuiz(jid, 'Capital of Sri Lanka?', ['Colombo', 'Sri Jayawardenepura Kotte', 'Kandy'], 1)
await sock.paginate(msg, items, { title: '📋 Results', perPage: 5, format: (item, i) => `${i + 1}. ${item}` })
```

</details>

---

<details>
<summary><h2>🤖 9. Meta AI Features (Code Cards, Action Bar, Feedback & HTML Mini Apps)</h2></summary>

```javascript
import { checkHtmlApp } from 'supunfernando-baileys'

// 1. Meta AI </> code + View code card (with native Copy / Share / Like / Unlike bar)
await sock.sendMetaAiCode(jid, {
    title: 'Supun AI',
    blocks: [
        { type: 'code', language: 'text', code: 'Samaharu hithuwa Supun MD iwara kiyala.\nEth apahu awa V5 ekka!' },
        { type: 'text', text: '4. Video Ekata Kiyanna Puluwan Widiya' },
        { type: 'code', language: 'text', code: '"Yaluwe, godak kalekata passe mama apahu Supun MD V5 ekka..."' }
    ],
    feedbackButtons: true // optional explicit Copy, Share, Like, Unlike buttons for groups
})

// 2. Normal message with bottom Copy / Share / Like / Unlike action bar
await sock.sendAiActionMessage(jid, 'Hello! Normal message with Copy, Share, Like & Unlike bar.')
await sock.sendMessage(jid, { text: 'Via sendMessage shortcut', aiActions: true })

// 3. Send Meta AI Positive / Negative Feedback
await sock.sendBotFeedback(jid, msg.key, 'like') // 'like' | 'unlike' | 'positive' | 'negative'

// 4. AIRich & HTML Mini Apps
await sock.sendRichMessage(jid, { text: 'Quick AI Rich message', suggestions: ['Help', 'Status'] })
await sock.sendCodeBlock(jid, 'const x = 42;', msg, { language: 'javascript', title: 'Snippet' })
await sock.sendTable(jid, 'Summary', ['Item', 'Value'], [['Version', '0.0.20']])
if (checkHtmlApp('<h1>Hello</h1>').ok) {
    await sock.sendRichHtml(jid, { title: 'Mini App', html: '<h1>Supun Baileys</h1>' })
}
```

</details>

---

<details>
<summary><h2>🎨 10. MessageBuilder v4.7 (MB)</h2></summary>

```javascript
import { MB } from 'supunfernando-baileys'

// Native Flow Buttons
await new MB.Button(sock)
    .setImage('https://example.com/banner.jpg')
    .setTitle('Mr. Supun Fernando Menu')
    .setBody('Choose an action:')
    .setFooter('supunfernando-baileys')
    .addReply('Ping', 'ping')
    .addUrl('Website', 'https://supunofc.site')
    .addCopy('Copy Code', 'SUPUN2026')
    .send(jid)

// Multi-Card Carousel
const card1 = await new MB.Button(sock).setImage('./c1.jpg').setBody('Card 1').addReply('Select', 'c1').toCard()
await new MB.Carousel(sock).setBody('Browse:').setFooter('Supun').addCard([card1]).send(jid)

// AIRich Builder
await new MB.AIRich(sock)
    .setTitle('Supun AI Assistant')
    .addText('Diagnostic report:')
    .addCode('javascript', `console.log('supunfernando-baileys')`)
    .addTable([['Module', 'Status'], ['CommandEngine', 'Ready'], ['VoIP', 'Ready']])
    .addSuggest(['Main Menu', 'Health'])
    .send(jid)
```

</details>

---

<details>
<summary><h2>📦 11. CFC-CCH v2.0.0, 🕶️ Private Relay (sPR) & 🖼️ WWeb Screenshot</h2></summary>

```javascript
import { cfc } from 'supunfernando-baileys'
import puppeteer from 'puppeteer'

// 1. CFC-CCH v2.0.0 local group history bundle
const history = cfc(sock).builder()
const m = history.addText('Hello from CFC bundle', { participant: '94712345678@s.whatsapp.net', fromMe: false })
history.addReaction(m, '👍', { participant: '94712345678@s.whatsapp.net' })
await history.send('120363000000000000@g.us', '94712345678@s.whatsapp.net')

// 2. Private Relay (sPR) — visible only to included participants
await sock.sendPrivateRelay(groupJid, { text: '🔒 Secret message just for you!' }, { mode: 'include', target: [senderJid], quoted: msg })
await sock.resetGroupSenderKey(groupJid)

// 3. WhatsApp Web Screenshot (requires puppeteer)
sock.wweb.usePuppeteer(puppeteer)
const png = await sock.wweb.screenshotChat(chatJid)
await sock.sendMessage(chatJid, { image: png, caption: '📸 Chat Screenshot' })
```

</details>

---

<details>
<summary><h2>📢 12. Status, Reshare, Mute/Unmute, Notifications & Stickers</h2></summary>

```javascript
import { StatusFont, StatusLinkType, locationSticker, linkSticker, makeStatusAudienceMetadata } from 'supunfernando-baileys'

// 1. Styled Status, Group Status & Close Friends Audience
await sock.sendStatus({ text: '🚀 supunfernando-baileys!', backgroundColor: '#1e293b', font: StatusFont.BEBAS_NEUE }, statusJidList)
await sock.sendGroupStatus(groupJid, { text: '📢 Group Status!', backgroundColor: '#0f172a' })
await sock.sendStatus({ text: 'VIP Circle Only' }, statusJidList, { audience: 'close_friends' })

// 2. Status Reshare (Repost)
await sock.reshareStatus(incomingStatusMsg, { caption: 'Reshared! 🔁', statusJidList })

// 3. Contact Status Mute / Unmute & Get Notifications Enable / Disable
await sock.muteStatus('94712345678@s.whatsapp.net')
await sock.unmuteStatus('94712345678@s.whatsapp.net')
await sock.enableStatusNotifications('94712345678@s.whatsapp.net')
await sock.disableStatusNotifications('94712345678@s.whatsapp.net')

// 4. Status Stickers, Auto Status, Sticker Audio & Sticker Reactions
await sock.sendMessage('status@broadcast', {
    image: { url: './story.jpg' },
    statusStickers: [
        locationSticker({ latitude: 6.9271, longitude: 79.8612, name: 'Colombo' }),
        linkSticker({ url: 'https://supunofc.site', title: 'Website', linkType: StatusLinkType.RASTERIZED_LINK_FULL_URL })
    ],
    statusAudience: makeStatusAudienceMetadata({ listName: 'VIP', listEmoji: '💜' })
}, { statusJidList })

await sock.markStatusSeen(statusMsg.key)
await sock.reactStatus(statusMsg.key, '🔥')
await sock.reactWithSticker(incomingMsg.key, fs.readFileSync('./sticker.webp'))
await sock.sendStickerAudio(jid, { image: fs.readFileSync('./img.png'), audio: fs.readFileSync('./voice.mp3'), packname: 'Supun', author: 'Mr. Supun Fernando' })
```

</details>

---

<details>
<summary><h2>👥 13. Groups, Group Theme, Chat Management & Business</h2></summary>

```javascript
// Groups & Communities
const group = await sock.groupCreate('Supun Group', ['94712345678@s.whatsapp.net'])
await sock.groupParticipantsAdd(group.id, ['94712345678@s.whatsapp.net'])
await sock.groupParticipantsPromote(group.id, ['94712345678@s.whatsapp.net'])
await sock.updateMemberLabel(group.id, 'VIP Member')
const community = await sock.communityCreate('Supun Community', 'Official')
await sock.communityLinkGroup(community.id, group.id)

// Group Theme & Admin Labels
await sock.groupTheme(groupJid, { type: 'color', color: 'biru', noDoodle: true })
await sock.groupTheme(groupJid, { type: 'image', image: 'https://example.com/bg.jpg', dimLevel: 0.15 })
await sock.labelAdminMessage(groupJid, msg.key.id, { participant: msg.key.participant })
await sock.syncGroupAdminMemberLabel(groupJid, { memberLabelText: 'Admin' })

// Chat Actions, App/Chat Theme & Wallpaper
await sock.pinChat(jid, true)
await sock.archiveChat(jid, true)
await sock.muteChat(jid, Date.now() + 3600_000)
await sock.markChatRead(jid)
await sock.blockContact(jid)
await sock.setAppTheme('dark')
await sock.setChatTheme(jid, '34')
await sock.setChatWallpaper(jid, 12, { doodle: true })
await sock.setChatWallpaperFromImage(jid, fs.readFileSync('./wallpaper.jpg'))

// Business Short Link, Chat Lists & Business AI Agent
await sock.createBusinessShortLink({ message: "Hello! I'm interested.", enabled: true })
const vipList = await sock.createList('VIP Customers', { color: 2, chatIds: [jid] })
await sock.setFavorites(['94712345678@s.whatsapp.net'])
```

</details>

---

<details>
<summary><h2>📰 14. Newsletters (Channels) & Channel Status</h2></summary>

```javascript
// Create, Follow, Directory, Polls, Pin & Star
const ch = await sock.channelCreate('Supun Updates', 'Official channel')
await sock.channelFollow('120363000000000000@newsletter')
await sock.sendChannelMessage(channelJid, 'Hello subscribers!')
const dir = await sock.newsletterDirectoryList({ limit: 20 })
const found = await sock.newsletterDirectorySearch('tech', { limit: 20 })
await sock.newsletterReactMessage(channelJid, serverId, '🔥')
await sock.newsletterSendPollVote(channelJid, pollServerId, ['Option 1'])
const voters = await sock.newsletterPollVoters(channelJid, pollServerId)
await sock.newsletterPinMessages(channelJid, serverId)
await sock.pinChannel(channelJid)
await sock.newsletterStarMessage(channelJid, msg.key.id)
await sock.newsletterUnstarMessage(channelJid, msg.key.id)

// Admin, Owner, Settings, AI/Partnership Labels & Question Responses
await sock.newsletterAdminPromote(channelJid, userJid)
await sock.channelDemote(channelJid, userJid)
await sock.channelChangeOwner(channelJid, newOwnerJid)
const adminCount = await sock.channelAdminCount(channelJid)
const pendingInvites = await sock.newsletterPendingAdminInvites(channelJid)
await sock.newsletterUpdateUserSetting(channelJid, 'ADMIN_NOTIFICATIONS', true)
await sock.newsletterLabelAiContent(channelJid, serverId)
await sock.newsletterLabelPaidPartnership(channelJid, serverId)
const qResponses = await sock.newsletterQuestionResponses(channelJid, serverId)
await sock.newsletterQuestionResponseState(channelJid, serverId, responseServerId, 'APPROVED')

// Channel Status Stories & Theme
const posted = await sock.sendNewsletterStatus(channelJid, { image: { url: './poster.jpg' }, caption: 'New release!' })
await sock.newsletterTheme(channelJid, { type: 'color', color: 'blue', bubble: 'Royal-Blue@Minimal' })
```

</details>

---

<details>
<summary><h2>📞 15. VoIP Audio, Video, Screen-Share, Recorder & Auto Call Answer</h2></summary>

```javascript
import { Voip, makeVoipClient, makeCallEngine } from 'supunfernando-baileys'

const calls = makeCallEngine(sock, { ffmpegPath: 'ffmpeg', ffprobePath: 'ffprobe', maxConcurrentCalls: 4 })
await calls.call('94712345678', './song.mp3', undefined, { autoEndCall: true, autoDowngrade: true })

const voip = new Voip(sock)
await voip.listen()
const call = await voip.call('94712345678', './song.mp3')
call.record({ dir: './recordings' })
await call.stopAndSendRecording({ sock, targetJid: '94712345678@s.whatsapp.net' })

// Auto Call Answer & Controller
await sock.enableAutoCallAnswer({
    mode: 'both',           // 'both' | 'audio' | 'video' | 'reject' | 'ignore'
    answerDelaySec: 2,
    maxCallDurationSec: 180,
    autoRecord: true,
    audioSource: './welcome.mp3',
    blocklist: ['94770000000']
})
sock.disableAutoCallAnswer()
```

</details>

---

<details>
<summary><h2>🎤 16. Voice Recognition, Username & Profile</h2></summary>

```javascript
const sock = makeWASocket({
    auth: state,
    voiceRecognition: {
        enabled: true, pttOnly: true, wakePhrases: ['hey supun', 'bot'],
        transcribe: async ({ buffer, mimetype }) => await myWhisperTranscribe(buffer, mimetype)
    }
})
sock.ev.on('voice.command', async ({ chatJid, commandText, message }) => {
    await sock.sendMessage(chatJid, { text: `🎤 Command: ${commandText}` }, { quoted: message })
})

await sock.checkUsernameAvailability('supunfernando')
await sock.setUsername('supunfernando')
await sock.setUsernamePin('1234')
await sock.updateProfileName('Mr. Supun Fernando')
await sock.updateTextStatus('Building supunfernando-baileys 🚀', { emoji: '⚡' })
await sock.setSilenceUnknownCallers(true)
```

</details>

---

<details>
<summary><h2>⏰ 17. Scheduled Messages & Group Events</h2></summary>

```javascript
// Schedule (10 min – 14 days for chats/groups, 10 min – 30 days for newsletters)
const scheduled = await sock.scheduleMessage(jid, { text: '⏰ Scheduled reminder!' }, '30m')
await sock.sendMessage(groupJid, { image: { url: './flyer.jpg' }, caption: 'Starts soon!', scheduledAt: new Date(Date.now() + 3600_000) })
await sock.unscheduleMessage(jid, scheduled.key, scheduled.revealKeyId)

// Group Events & RSVP
const eventMsg = await sock.sendEvent(groupJid, {
    name: 'Developer Meetup', description: 'Monthly sync',
    startDate: new Date(Date.now() + 86400_000), call: 'video', extraGuestsAllowed: true
})
await sock.sendEventResponse(eventMsg, 'GOING') // 'GOING' | 'NOT_GOING' | 'MAYBE'
const rsvps = sock.getEventResponses(eventMsg)
```

</details>

---

<details>
<summary><h2>🛡️ 18. Account Health, Anti-Ban, Scam Alert & Calendar Calls</h2></summary>

```javascript
import { checkStatusWA, filterOptInRecipients } from 'supunfernando-baileys'

const status = await checkStatusWA('+94712345678')
const health = await sock.checkAccountHealth(jid)
const lock = await sock.fetchAccountReachoutTimelock()
const cap = await sock.fetchNewChatMessageCap()
const scam = sock.analyzeScam('Verify your WhatsApp OTP now at http://wa-verify.xyz')
const optInList = filterOptInRecipients(contacts, ['vip'])

sock.ev.on('scam.alert', (alert) => console.log(`⚠️ Scam Alert (${alert.riskLevel}):`, alert.reasons))

// Scheduled Call + Google/Outlook Calendar Links & .ics File
const cal = await sock.createScheduledCall(jid, {
    name: 'Team Sync', startDate: new Date(Date.now() + 3600_000), callType: 'video'
})
await sock.sendMessage(jid, { document: Buffer.from(cal.icsContent, 'utf8'), mimetype: 'text/calendar', fileName: 'meeting.ics' })
```

</details>

---

## 🌐 Community & Support

<div align="center">

<table>
<tr>
<td align="center"><a href="https://supunofc.site">🌐<br/><b>Website</b><br/>supunofc.site</a></td>
<td align="center"><a href="https://whatsapp.com/channel/0029Vb76Ri8JkK7GrUmDbp1x">💬<br/><b>WhatsApp Channel</b><br/>Join Channel</a></td>
<td align="center"><a href="https://www.youtube.com/@darkshadow_zap">▶️<br/><b>YouTube</b><br/>@darkshadow_zap</a></td>
</tr>
</table>

**Developer:** Mr. Supun Fernando (`itz-me-supunfernando`)  
Made with ❤️ in Sri Lanka 🇱🇰

</div>

---

## 📄 License

Licensed under the **Apache-2.0 License** — see [LICENSE](LICENSE).  
Copyright © 2026 **Mr. Supun Fernando**. All rights reserved.
