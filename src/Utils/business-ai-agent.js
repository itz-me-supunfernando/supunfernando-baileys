/* supunfernando-baileys — Maintained by Mr. Supun Fernando (https://supunofc.site). */
import { ChatListType } from './chat-lists.js';
import { isJidGroup } from '../WABinary/jid-utils.js';

const AI_RESPONDING_LIST_ID = 'ai_responding';
const AI_HANDOFF_LIST_ID = 'ai_handoff';
const DEFAULT_HANDOFF_KEYWORDS = ['human', 'agent', 'support', 'representative', 'manager', 'helpdesk'];

export const normalizeBusinessAiAgentConfig = (raw) => {
    const isBoolTrue = raw === true;
    const obj = raw && typeof raw === 'object' ? raw : {};
    return {
        enabled: isBoolTrue ? true : Boolean(obj.enabled),
        name: String(obj.name ?? 'Business AI Assistant'),
        instructions: String(obj.instructions ?? 'Be helpful, concise, and polite when answering customer inquiries.'),
        greeting: String(obj.greeting ?? 'Hello! I am an AI assistant. How can I help you today?'),
        handoffMessage: String(obj.handoffMessage ?? 'Connecting you with a human team member now. Please wait a moment.'),
        handoffKeywords: Array.isArray(obj.handoffKeywords)
            ? obj.handoffKeywords.map((k) => String(k).toLowerCase()).filter(Boolean)
            : [...DEFAULT_HANDOFF_KEYWORDS],
        autoReply: obj.autoReply !== false,
        replyInGroups: Boolean(obj.replyInGroups),
        syncLists: obj.syncLists !== false,
        cooldownMs: typeof obj.cooldownMs === 'number' && obj.cooldownMs >= 0 ? obj.cooldownMs : 1500,
        handler: typeof obj.handler === 'function' ? obj.handler : null
    };
};

const extractMessageText = (msg) => {
    const m = msg?.message;
    if (!m) {
        return '';
    }
    return (
        m.conversation
        || m.extendedTextMessage?.text
        || m.imageMessage?.caption
        || m.videoMessage?.caption
        || m.documentMessage?.caption
        || m.buttonsResponseMessage?.selectedDisplayText
        || m.listResponseMessage?.title
        || ''
    ).trim();
};

export const isAiAgentMessage = (msg) => {
    const m = msg?.message;
    if (!m) {
        return false;
    }
    return Boolean(
        m.botMetadata
        || m.messageContextInfo?.botMetadata
        || m.extendedTextMessage?.contextInfo?.botAgentMetadata
        || msg?.isAiAgent
    );
};

/**
 * Attach WhatsApp Business AI Agent features (AI Responding / AI Handoff lists,
 * keyword handoff, and pluggable auto-reply handler) to a Baileys socket.
 */
export const attachBusinessAiAgent = (sock, socketConfig = {}) => {
    let state = normalizeBusinessAiAgentConfig(socketConfig.businessAiAgent);
    const logger = socketConfig.logger || sock.logger;
    const respondingChats = new Set();
    const handoffChats = new Set();
    const lastReplyAt = new Map();
    const ensuredLists = new Set();

    const ensureAiList = async (listId, name, listType) => {
        if (!state.syncLists || ensuredLists.has(listId)) {
            return;
        }
        if (typeof sock.addLabel === 'function') {
            await sock.addLabel('', {
                id: listId,
                name,
                color: 0,
                deleted: false,
                type: listType,
                isActive: true
            }).catch(() => {});
            ensuredLists.add(listId);
        }
    };

    const markChatAiResponding = async (chatJid, active = true) => {
        if (!chatJid) {
            return { chatJid, active: false };
        }
        if (active) {
            handoffChats.delete(chatJid);
            respondingChats.add(chatJid);
            await ensureAiList(AI_RESPONDING_LIST_ID, 'AI Responding', ChatListType.AI_RESPONDING);
            if (state.syncLists && typeof sock.addChatLabel === 'function') {
                await sock.addChatLabel(chatJid, AI_RESPONDING_LIST_ID).catch(() => {});
            }
            if (state.syncLists && typeof sock.removeChatLabel === 'function') {
                await sock.removeChatLabel(chatJid, AI_HANDOFF_LIST_ID).catch(() => {});
            }
        }
        else {
            respondingChats.delete(chatJid);
            if (state.syncLists && typeof sock.removeChatLabel === 'function') {
                await sock.removeChatLabel(chatJid, AI_RESPONDING_LIST_ID).catch(() => {});
            }
        }
        return { chatJid, active: Boolean(active), listId: AI_RESPONDING_LIST_ID };
    };

    const handoffChatToHuman = async (chatJid, opts = {}) => {
        if (!chatJid) {
            return { handedOff: false, reason: 'invalid-jid' };
        }
        respondingChats.delete(chatJid);
        handoffChats.add(chatJid);
        await ensureAiList(AI_HANDOFF_LIST_ID, 'AI Handoff', ChatListType.AI_HANDOFF);
        if (state.syncLists) {
            if (typeof sock.removeChatLabel === 'function') {
                await sock.removeChatLabel(chatJid, AI_RESPONDING_LIST_ID).catch(() => {});
            }
            if (typeof sock.addChatLabel === 'function') {
                await sock.addChatLabel(chatJid, AI_HANDOFF_LIST_ID).catch(() => {});
            }
        }
        if (opts.notify !== false && state.handoffMessage && typeof sock.sendMessage === 'function') {
            await sock.sendMessage(chatJid, { text: opts.message || state.handoffMessage }).catch((err) => {
                logger?.debug?.({ err, chatJid }, 'biz-ai handoff notification failed');
            });
        }
        sock.ev?.emit?.('biz-ai.handoff', {
            chatJid,
            reason: opts.reason || 'manual',
            timestamp: Date.now()
        });
        return { handedOff: true, chatJid, reason: opts.reason || 'manual', listId: AI_HANDOFF_LIST_ID };
    };

    const resumeChatAi = async (chatJid) => {
        const res = await markChatAiResponding(chatJid, true);
        sock.ev?.emit?.('biz-ai.resumed', { chatJid, timestamp: Date.now() });
        return { resumed: true, ...res };
    };

    const getAiAgentChats = () => ({
        responding: Array.from(respondingChats),
        handoff: Array.from(handoffChats)
    });

    const updateBusinessAiSettings = (updates = {}) => {
        state = normalizeBusinessAiAgentConfig({
            ...state,
            ...(updates === true ? { enabled: true } : updates)
        });
        return getBusinessAiSettings();
    };

    const getBusinessAiSettings = () => ({
        enabled: state.enabled,
        name: state.name,
        instructions: state.instructions,
        greeting: state.greeting,
        handoffMessage: state.handoffMessage,
        handoffKeywords: [...state.handoffKeywords],
        autoReply: state.autoReply,
        replyInGroups: state.replyInGroups,
        syncLists: state.syncLists,
        cooldownMs: state.cooldownMs,
        hasHandler: typeof state.handler === 'function'
    });

    const handleUpsert = async ({ messages = [], type } = {}) => {
        if (!state.enabled || !state.autoReply || (type && type !== 'notify')) {
            return;
        }
        for (const msg of messages) {
            const chatJid = msg?.key?.remoteJid;
            if (!chatJid || msg?.key?.fromMe || chatJid === 'status@broadcast') {
                continue;
            }
            if (!state.replyInGroups && isJidGroup(chatJid)) {
                continue;
            }
            const text = extractMessageText(msg);
            if (!text) {
                continue;
            }
            if (handoffChats.has(chatJid)) {
                continue;
            }
            const lower = text.toLowerCase();
            const matchedKeyword = state.handoffKeywords.find((kw) => lower.includes(kw));
            if (matchedKeyword) {
                await handoffChatToHuman(chatJid, { reason: `keyword:${matchedKeyword}` });
                continue;
            }
            if (typeof state.handler !== 'function') {
                continue;
            }
            const now = Date.now();
            if (state.cooldownMs > 0 && now - (lastReplyAt.get(chatJid) ?? 0) < state.cooldownMs) {
                continue;
            }
            lastReplyAt.set(chatJid, now);
            try {
                await markChatAiResponding(chatJid, true);
                const replyText = await state.handler({
                    text,
                    msg,
                    chatJid,
                    sender: msg.key?.participant || chatJid,
                    agent: getBusinessAiSettings()
                });
                if (typeof replyText === 'string' && replyText.trim() && typeof sock.sendMessage === 'function') {
                    await sock.sendMessage(chatJid, { text: replyText.trim() }, { quoted: msg });
                    sock.ev?.emit?.('biz-ai.reply', {
                        chatJid,
                        prompt: text,
                        reply: replyText.trim(),
                        timestamp: Date.now()
                    });
                }
            }
            catch (err) {
                logger?.debug?.({ err, chatJid }, 'biz-ai handler failed');
            }
        }
    };

    sock.ev?.on?.('messages.upsert', handleUpsert);

    const methods = {
        enableBusinessAiAgent: (opts = {}) => updateBusinessAiSettings({ ...(opts === true ? {} : opts), enabled: true }),
        disableBusinessAiAgent: () => updateBusinessAiSettings({ enabled: false }),
        setBusinessAiHandler: (handler) => updateBusinessAiSettings({ handler }),
        updateBusinessAiSettings,
        getBusinessAiSettings,
        markChatAiResponding,
        handoffChatToHuman,
        resumeChatAi,
        getAiAgentChats,
        isAiAgentMessage
    };

    Object.assign(sock, methods);
    return methods;
};
