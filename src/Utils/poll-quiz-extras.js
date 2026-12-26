/* supunfernando-baileys — Maintained by Mr. Supun Fernando (https://supunofc.site). */
import { Boom } from '../Foundation/boom.js';
import { isJidGroup, isLidUser, isPnUser, jidDecode, jidNormalizedUser } from '../WABinary/index.js';
import { getAggregateVotesInPollMessage } from './messages.js';
import { getInteractiveResponse } from './interactive.js';

const UNITS = { s: 1000, m: 60000, h: 3600000, d: 86400000 };
const MAX_MS = 2 ** 31 - 1;
const MIN_MS = 5000;
const MAX_TRACKED_POLLS = 200;
const MAX_ALBUM = 10;
const KEYCAPS = ['1️⃣', '2️⃣', '3️⃣', '4️⃣', '5️⃣', '6️⃣', '7️⃣', '8️⃣', '9️⃣', '🔟'];
const PAGE_PREFIX = 'baileys-page:';
const MAX_PAGE_SESSIONS = 1000;
const DEFAULT_DENIED = '🚫 Este botón no es para ti.';
const DEFAULT_EXPIRED = '⌛ Este botón ya venció. Pide el comando otra vez.';

const phone = (jid) => `@${jid.split('@')[0].split(':')[0]}`;
const userPart = (jid) => (jid ? jidDecode(jid)?.user : undefined);

/** Parses `'30s'`, `'15m'`, `'2h'`, `'1d'` or a number of milliseconds. */
export const parseDuration = (value) => {
    if (typeof value === 'number') {
        if (!Number.isFinite(value) || value <= 0) {
            throw new Boom('The interval must be greater than 0', { statusCode: 400 });
        }
        return value;
    }
    const match = /^(\d+)\s*([smhd])$/i.exec(String(value).trim());
    if (!match) {
        throw new Boom(`Invalid interval "${value}": use 30s, 15m, 2h or 1d`, { statusCode: 400 });
    }
    const ms = Number(match[1]) * UNITS[match[2].toLowerCase()];
    if (ms <= 0) {
        throw new Boom('The interval must be greater than 0', { statusCode: 400 });
    }
    return ms;
};

/** Summarizes poll votes into totals, percentages, and winners. */
export const summarizeVotes = (pollKey, pollName, votes) => {
    const unique = (voters) => [...new Set(voters)];
    const options = votes.map((option) => {
        const voters = unique(option.voters || []);
        return { name: option.name, voters, votes: voters.length };
    });
    const everyone = new Set(options.flatMap((option) => option.voters));
    const total = everyone.size;
    const best = Math.max(0, ...options.map((option) => option.votes));
    return {
        pollKey,
        pollName,
        total,
        options: options.map((option) => ({
            ...option,
            percent: total ? Math.round((option.votes / total) * 100) : 0
        })),
        winners: best ? options.filter((option) => option.votes === best).map((option) => option.name) : []
    };
};

/** Formats a closed timed poll summary message. */
export const formatResult = (result, showVoters = true) => {
    const lines = result.options.map((option) => {
        const bar = '█'.repeat(Math.round(option.percent / 10)).padEnd(10, '░');
        const voters = showVoters && option.voters.length ? `\n   ${option.voters.map(phone).join(' ')}` : '';
        return `▢ *${option.name}*\n   ${bar} ${option.votes} (${option.percent}%)${voters}`;
    });
    const verdict = !result.total
        ? 'Nadie votó.'
        : result.winners.length > 1
            ? `🤝 Empate: ${result.winners.join(', ')}`
            : `🏆 Ganó: *${result.winners[0]}*`;
    return `📊 *Encuesta cerrada*\n${result.pollName}\n\n${lines.join('\n\n')}\n\n${verdict}\n👥 ${result.total} voto${result.total === 1 ? '' : 's'}`;
};

const getPollObject = (message) => (
    message?.pollCreationMessageV5 ||
    message?.pollCreationMessageV6 ||
    message?.pollCreationMessageV4 ||
    message?.pollCreationMessageV3 ||
    message?.pollCreationMessageV2 ||
    message?.pollCreationMessage
);

const extractSenderIds = (msg, me) => {
    const key = msg?.key || {};
    const chat = key.remoteJid || '';
    const isGroup = Boolean(isJidGroup(chat)) || chat === 'status@broadcast';
    let pn;
    let lid;
    if (key.fromMe && me) {
        pn = me.id ? jidNormalizedUser(me.id) : undefined;
        lid = me.lid ? jidNormalizedUser(me.lid) : undefined;
    }
    else {
        const main = isGroup ? key.participant || msg.participant : key.remoteJid;
        const alt = isGroup ? key.participantAlt : key.remoteJidAlt;
        for (const candidate of [main, alt]) {
            if (!candidate) continue;
            const normalized = jidNormalizedUser(candidate);
            if (!pn && isPnUser(normalized)) pn = normalized;
            else if (!lid && isLidUser(normalized)) lid = normalized;
        }
    }
    return { chat, isGroup, pn, lid, number: userPart(pn), id: userPart(lid) };
};

const sameSender = (a, b) => (
    (Boolean(a.pn) && a.pn === b.pn) ||
    (Boolean(a.lid) && a.lid === b.lid) ||
    (Boolean(a.number) && a.number === b.number) ||
    (Boolean(a.id) && a.id === b.id)
);

/**
 * Attaches poll, timed poll, image poll, quiz, and interactive pagination helpers
 * (`sendPoll`, `getPollVotes`, `sendTimedPoll`, `openPolls`, `sendImagePoll`,
 * `sendQuiz`, `getQuizResult`, `paginate`, `disableButtons`) to a Baileys socket.
 */
export const makePollQuizExtras = (sock, config = {}) => {
    const logger = config.logger;
    const polls = new Map();
    const openTimed = new Map();
    const pageSessions = new Map();
    const processedPageTaps = new Set();
    let pageCounter = 0;

    const pollIdOf = (key) => (key?.id ? `${key.remoteJid || ''}|${key.id}` : undefined);

    const rememberPoll = (msg) => {
        const id = pollIdOf(msg?.key);
        const content = msg?.message;
        if (!id || !content || !getPollObject(content)) return;
        if (!polls.has(id)) {
            polls.set(id, { message: content, key: msg.key, updates: new Map() });
            if (polls.size > MAX_TRACKED_POLLS) {
                polls.delete(polls.keys().next().value);
            }
        }
    };

    const aggregate = (tracked, meId) => getAggregateVotesInPollMessage(
        { message: tracked.message, pollUpdates: [...tracked.updates.values()] },
        meId
    ).map((option) => ({ name: option.name, voters: option.voters }));

    const pollNameOf = (message) => getPollObject(message)?.name || '';

    const findPoll = (pollKey) => {
        const id = typeof pollKey === 'string'
            ? [...polls.keys()].find((entry) => entry.endsWith(`|${pollKey}`))
            : pollIdOf(pollKey);
        return id ? polls.get(id) : undefined;
    };

    const resolveSender = async (msg) => {
        const base = extractSenderIds(msg, sock.user);
        let { pn, lid } = base;
        try {
            const mapping = sock.signalRepository?.lidMapping;
            if (lid && !pn && mapping?.getPNForLID) {
                const found = await mapping.getPNForLID(lid);
                if (found) pn = jidNormalizedUser(found);
            }
            else if (pn && !lid && mapping?.getLIDForPN) {
                const found = await mapping.getLIDForPN(pn);
                if (found) lid = jidNormalizedUser(found);
            }
        }
        catch (error) {
            logger?.debug?.({ error }, 'could not resolve sender through LID mapping');
        }
        return { ...base, pn, lid, number: userPart(pn), id: userPart(lid) };
    };

    const disableButtons = async (msg, text) => {
        const content = msg?.message?.interactiveMessage || msg?.message?.buttonsMessage;
        const original = (content && 'body' in content ? content.body?.text : undefined) ||
            (content && 'contentText' in content ? content.contentText : undefined) ||
            '';
        const jid = msg?.key?.remoteJid;
        if (!jid) return false;
        try {
            await sock.sendMessage(jid, { text: text ?? (original || '✅'), edit: msg.key });
            return true;
        }
        catch (error) {
            logger?.debug?.({ error }, 'could not edit the message to disable its buttons');
            return false;
        }
    };

    const isAllowedTap = async (session, tap, msg) => {
        const { who } = session;
        if (who === 'anyone') return true;
        if (typeof who === 'function') return Boolean(await who(tap, msg));
        if (who === 'admins' && tap.isGroup && typeof sock.groupMetadata === 'function') {
            try {
                const meta = await sock.groupMetadata(tap.chat);
                return Boolean(meta?.participants?.some(
                    (p) => (p.admin === 'admin' || p.admin === 'superadmin') &&
                        (p.id === tap.pn || p.id === tap.lid || p.pn === tap.pn)
                ));
            }
            catch {
                return false;
            }
        }
        return sameSender(session.owner, tap);
    };

    sock.ev.on('messages.upsert', async ({ messages, type }) => {
        for (const msg of messages || []) {
            rememberPoll(msg);
        }
        if (type !== 'notify' && type !== 'append') return;
        for (const msg of messages || []) {
            if (!msg || !msg.message) continue;
            const reply = getInteractiveResponse(msg);
            if (!reply?.id?.startsWith(PAGE_PREFIX)) continue;
            const tapKey = msg.key?.id ? `${msg.key.remoteJid || ''}|${msg.key.id}` : undefined;
            if (tapKey) {
                if (processedPageTaps.has(tapKey)) continue;
                processedPageTaps.add(tapKey);
                if (processedPageTaps.size > 500) {
                    processedPageTaps.delete(processedPageTaps.keys().next().value);
                }
            }
            const [, token = '', ...rest] = reply.id.split(':');
            const chat = msg.key.remoteJid;
            const say = async (text) => {
                if (text && chat) await sock.sendMessage(chat, { text }, { quoted: msg });
            };
            const session = pageSessions.get(token);
            if (!session || session.expiresAt < Date.now()) {
                pageSessions.delete(token);
                await say(session ? session.expired : DEFAULT_EXPIRED);
                continue;
            }
            const sender = await resolveSender(msg);
            if (!(await isAllowedTap(session, sender, msg))) {
                await say(session.denied);
                continue;
            }
            session.expiresAt = Date.now() + session.ttlMs;
            try {
                await session.handle({ msg, reply, sender }, rest.join(':'));
            }
            catch (error) {
                logger?.warn?.({ error }, 'pagination button handler failed');
            }
        }
    });

    sock.ev.on('messages.update', async (updates) => {
        for (const { key, update } of updates || []) {
            const incoming = update?.pollUpdates;
            const id = pollIdOf(key);
            if (!incoming?.length || !id) continue;
            try {
                let tracked = polls.get(id);
                if (!tracked && config.getMessage) {
                    const stored = await config.getMessage(key);
                    if (stored) {
                        rememberPoll({ key, message: stored });
                        tracked = polls.get(id);
                    }
                }
                if (!tracked) {
                    logger?.debug?.({ key }, 'poll vote ignored: poll message unknown (provide getMessage)');
                    continue;
                }
                for (const vote of incoming) {
                    const voter = vote.pollUpdateMessageKey?.participant || vote.pollUpdateMessageKey?.remoteJid || '';
                    tracked.updates.set(voter, vote);
                    sock.ev.emit('poll.votes', {
                        pollKey: tracked.key,
                        pollName: pollNameOf(tracked.message),
                        votes: aggregate(tracked, sock.user?.id),
                        voter
                    });
                }
            }
            catch (error) {
                logger?.warn?.({ error }, 'could not process a poll vote');
            }
        }
    });

    const sendPoll = async (jid, name, values, poll = {}, options) => {
        const sent = await sock.sendMessage(jid, { poll: { name, values, selectableCount: 1, ...poll } }, options);
        rememberPoll(sent);
        return sent;
    };

    const getPollVotes = (pollKey) => {
        const tracked = findPoll(pollKey);
        if (!tracked) return undefined;
        return {
            pollKey: tracked.key,
            pollName: pollNameOf(tracked.message),
            votes: aggregate(tracked, sock.user?.id)
        };
    };

    const sendQuiz = async (jid, name, values, correctAnswer, options) => {
        const sent = await sock.sendMessage(
            jid,
            { poll: { name, values, selectableCount: 1, correctAnswer, pollType: 'QUIZ' } },
            options
        );
        rememberPoll(sent);
        return sent;
    };

    const getQuizResult = (pollKey) => {
        const tracked = findPoll(pollKey);
        const poll = getPollObject(tracked?.message);
        const correct = poll?.correctAnswer?.optionName;
        if (!tracked || !correct) return undefined;
        const votes = aggregate(tracked, sock.user?.id);
        const right = votes.find((option) => option.name === correct)?.voters ?? [];
        const wrong = [...new Set(votes.filter((option) => option.name !== correct).flatMap((option) => option.voters))];
        return { pollKey: tracked.key, pollName: pollNameOf(tracked.message), correct, right, wrong, votes };
    };

    const closeTimedPoll = async (id, showVoters, onClose, message) => {
        const entry = openTimed.get(id);
        if (!entry) return;
        openTimed.delete(id);
        try {
            const found = getPollVotes(message.key);
            const result = summarizeVotes(message.key, found?.pollName || entry.name, found?.votes || []);
            await sock.sendMessage(entry.jid, { text: formatResult(result, showVoters) }, { quoted: message });
            await onClose?.(result);
        }
        catch (error) {
            logger?.warn?.({ error }, 'could not send the result of a timed poll');
        }
    };

    const sendTimedPoll = async (jid, name, values, { closeAfter, selectableCount = 1, showVoters = true, onClose } = {}, options) => {
        const ms = closeAfter instanceof Date ? closeAfter.getTime() - Date.now() : parseDuration(closeAfter);
        if (!Number.isFinite(ms) || ms < MIN_MS || ms > MAX_MS) {
            throw new Boom('closeAfter must be between 5 seconds and 24 days', { statusCode: 400 });
        }
        const message = await sendPoll(jid, name, values, { selectableCount }, options);
        if (!message?.key?.id) {
            throw new Boom('WhatsApp did not accept the poll', { statusCode: 500 });
        }
        const id = message.key.id;
        const timer = setTimeout(() => void closeTimedPoll(id, showVoters, onClose, message), ms);
        timer?.unref?.();
        const closesAt = new Date(Date.now() + ms);
        openTimed.set(id, { jid, name, closesAt: closesAt.getTime(), timer });
        return {
            message,
            closesAt,
            cancel: () => {
                const entry = openTimed.get(id);
                if (entry) clearTimeout(entry.timer);
                return openTimed.delete(id);
            }
        };
    };

    const openPolls = () => [...openTimed.entries()].map(([id, entry]) => ({
        id,
        jid: entry.jid,
        name: entry.name,
        closesAt: new Date(entry.closesAt)
    }));

    const sendImagePoll = async (jid, poll, options) => {
        const choices = poll?.options;
        if (!Array.isArray(choices) || choices.length < 2 || choices.length > MAX_ALBUM) {
            throw new Boom(`An image poll needs between 2 and ${MAX_ALBUM} options`, { statusCode: 400 });
        }
        const albumItems = choices.map((choice, index) => ({
            image: choice.image,
            caption: `${KEYCAPS[index]} ${choice.text}`
        }));
        const album = typeof sock.sendAlbum === 'function'
            ? await sock.sendAlbum(jid, albumItems, options)
            : await sock.sendMessage(jid, { album: albumItems }, options);
        const values = choices.map((choice) => choice.text);
        const sent = await sendPoll(jid, poll.name, values, { selectableCount: poll.selectableCount ?? 1 }, options);
        return { album, poll: sent };
    };

    const createPageSession = (owner, options, handle) => {
        if (pageSessions.size >= MAX_PAGE_SESSIONS) {
            const now = Date.now();
            for (const [t, s] of pageSessions) {
                if (s.expiresAt < now) pageSessions.delete(t);
            }
            if (pageSessions.size >= MAX_PAGE_SESSIONS) {
                pageSessions.delete(pageSessions.keys().next().value);
            }
        }
        pageCounter += 1;
        const token = `${Date.now().toString(36)}${pageCounter.toString(36)}${Math.floor(Math.random() * 1296).toString(36)}`;
        const ttlMs = options.ttlMs ?? 120000;
        pageSessions.set(token, {
            owner,
            who: options.who ?? 'sender',
            denied: options.denied ?? DEFAULT_DENIED,
            expired: options.expired ?? DEFAULT_EXPIRED,
            ttlMs,
            expiresAt: Date.now() + ttlMs,
            handle
        });
        return token;
    };

    const paginate = async (msg, items, options = {}) => {
        const jid = msg?.key?.remoteJid;
        if (!jid) {
            throw new Boom('The message has no chat', { statusCode: 400 });
        }
        if (!Array.isArray(items) || !items.length) {
            return sock.sendMessage(jid, { text: options.empty ?? 'No hay nada que mostrar.' }, { quoted: msg });
        }
        const perPage = Math.max(1, Math.floor(options.perPage ?? 5));
        const pages = Math.ceil(items.length / perPage);
        const owner = await resolveSender(msg);
        let last;
        let token = '';

        const show = async (page, quoted) => {
            const start = page * perPage;
            const lines = items
                .slice(start, start + perPage)
                .map((item, index) => (options.format ? options.format(item, start + index) : `${start + index + 1}. ${String(item)}`));
            const text = `${options.title ? `${options.title}\n\n` : ''}${lines.join('\n')}`;
            const buttons = [];
            if (page > 0) {
                buttons.push({
                    id: `${PAGE_PREFIX}${token}:go:${page - 1}`,
                    displayText: options.prevText ?? '◀ Anterior'
                });
            }
            if (page < pages - 1) {
                buttons.push({
                    id: `${PAGE_PREFIX}${token}:go:${page + 1}`,
                    displayText: options.nextText ?? 'Siguiente ▶'
                });
            }
            const footer = `${options.footer ? `${options.footer} · ` : ''}Página ${page + 1} de ${pages}`;
            const sent = buttons.length
                ? await sock.sendMessage(jid, { text, footer, buttons, nativeFlowButtons: true }, { quoted })
                : await sock.sendMessage(jid, { text, footer }, { quoted });
            if (last) {
                void disableButtons(last).catch(() => undefined);
            }
            last = sent;
            return sent;
        };

        if (pages > 1) {
            token = createPageSession(owner, options, async (tap, payload) => {
                const page = Number(payload.replace('go:', ''));
                if (Number.isInteger(page) && page >= 0 && page < pages) {
                    await show(page, tap.msg);
                }
            });
        }
        try {
            return await show(0, msg);
        }
        catch (error) {
            if (token) pageSessions.delete(token);
            throw error;
        }
    };

    return {
        sendPoll,
        getPollVotes,
        sendQuiz,
        getQuizResult,
        sendTimedPoll,
        openPolls,
        sendImagePoll,
        paginate,
        disableButtons
    };
};
