/* supunfernando-baileys — Maintained by Mr. Supun Fernando (https://supunofc.site). */

export const ChatListType = {
    NONE: 0,
    UNREAD: 1,
    GROUPS: 2,
    FAVORITES: 3,
    PREDEFINED: 4,
    CUSTOM: 5,
    COMMUNITY: 6,
    SERVER_ASSIGNED: 7,
    DRAFTED: 8,
    AI_HANDOFF: 9,
    CHANNELS: 10,
    AI_RESPONDING: 11,
    ARCHIVED: 12,
    LOCKED: 13,
    INVITES: 14,
    THIRD_PARTY: 15
};

export const PRESET_LIST_DEFINITIONS = {
    unread: { id: 'unread', name: 'Unread', type: ChatListType.UNREAD, predefinedId: 1 },
    groups: { id: 'groups', name: 'Groups', type: ChatListType.GROUPS, predefinedId: 2 },
    favorites: { id: 'favorites', name: 'Favorites', type: ChatListType.FAVORITES, predefinedId: 3 },
    community: { id: 'community', name: 'Communities', type: ChatListType.COMMUNITY, predefinedId: 6 },
    drafted: { id: 'drafted', name: 'Drafts', type: ChatListType.DRAFTED, predefinedId: 8 },
    channels: { id: 'channels', name: 'Channels', type: ChatListType.CHANNELS, predefinedId: 10 },
    archived: { id: 'archived', name: 'Archived', type: ChatListType.ARCHIVED, predefinedId: 12 },
    locked: { id: 'locked', name: 'Locked', type: ChatListType.LOCKED, predefinedId: 13 }
};

const resolvePreset = (presetOrType) => {
    if (typeof presetOrType === 'number') {
        return Object.values(PRESET_LIST_DEFINITIONS).find((p) => p.type === presetOrType);
    }
    const key = String(presetOrType || '').trim().toLowerCase();
    return PRESET_LIST_DEFINITIONS[key];
};

/**
 * Attach WhatsApp & WhatsApp Business Lists (Custom Lists, Presets, Favorites & Chat Associations) to a socket.
 */
export const attachChatLists = (sock) => {
    const lists = new Map();
    const listChats = new Map();
    let favorites = [];
    let order = [];

    const ensureChatSet = (listId) => {
        const id = String(listId);
        let set = listChats.get(id);
        if (!set) {
            set = new Set();
            listChats.set(id, set);
        }
        return set;
    };

    const upsertLocalList = (entry) => {
        if (!entry?.id) {
            return;
        }
        const id = String(entry.id);
        if (entry.deleted) {
            lists.delete(id);
            listChats.delete(id);
            return;
        }
        const prev = lists.get(id) || {};
        lists.set(id, {
            ...prev,
            ...entry,
            id,
            chatIds: Array.from(ensureChatSet(id))
        });
    };

    sock.ev?.on?.('labels.edit', (label) => {
        upsertLocalList(label);
    });

    sock.ev?.on?.('labels.association', ({ type, association } = {}) => {
        if (!association?.labelId || !association?.chatId) {
            return;
        }
        const labelId = String(association.labelId);
        const set = ensureChatSet(labelId);
        if (type === 'add') {
            set.add(association.chatId);
        }
        else if (type === 'remove') {
            set.delete(association.chatId);
        }
        if (lists.has(labelId)) {
            lists.get(labelId).chatIds = Array.from(set);
        }
    });

    sock.ev?.on?.('labels.reorder', ({ sortedLabelIds = [] } = {}) => {
        order = sortedLabelIds.map(String);
    });

    sock.ev?.on?.('favorites.update', ({ favorites: nextFavorites = [] } = {}) => {
        favorites = nextFavorites;
    });

    const getLists = () => {
        const all = Array.from(lists.values()).map((item) => ({
            ...item,
            chatIds: Array.from(ensureChatSet(item.id))
        }));
        all.sort((a, b) => {
            const idxA = order.indexOf(a.id);
            const idxB = order.indexOf(b.id);
            if (idxA !== -1 && idxB !== -1) {
                return idxA - idxB;
            }
            return (a.orderIndex ?? 0) - (b.orderIndex ?? 0);
        });
        return all;
    };

    const getList = (listId) => {
        const id = String(listId);
        const item = lists.get(id);
        if (!item) {
            return undefined;
        }
        return {
            ...item,
            chatIds: Array.from(ensureChatSet(id))
        };
    };

    const createList = async (name, opts = {}) => {
        const listName = String(name || '').trim();
        if (!listName) {
            throw new Error('List name is required');
        }
        const id = String(opts.id ?? Math.floor(Date.now() / 1000));
        const payload = {
            id,
            name: listName,
            color: typeof opts.color === 'number' ? opts.color : 0,
            predefinedId: opts.predefinedId,
            deleted: false,
            orderIndex: typeof opts.orderIndex === 'number' ? opts.orderIndex : lists.size,
            isActive: opts.isActive !== false,
            type: opts.type ?? ChatListType.CUSTOM,
            isImmutable: Boolean(opts.isImmutable)
        };
        await sock.addLabel('', payload);
        upsertLocalList(payload);
        if (Array.isArray(opts.chatIds) && opts.chatIds.length) {
            await addChatsToList(id, opts.chatIds);
        }
        return getList(id);
    };

    const updateList = async (listId, updates = {}) => {
        const id = String(listId);
        const existing = lists.get(id) || {};
        const payload = {
            id,
            name: updates.name ?? existing.name ?? id,
            color: updates.color ?? existing.color ?? 0,
            predefinedId: updates.predefinedId ?? existing.predefinedId,
            deleted: Boolean(updates.deleted),
            orderIndex: updates.orderIndex ?? existing.orderIndex,
            isActive: updates.isActive ?? existing.isActive ?? true,
            type: updates.type ?? existing.type ?? ChatListType.CUSTOM,
            isImmutable: updates.isImmutable ?? existing.isImmutable,
            muteEndTimeMs: updates.muteEndTimeMs ?? existing.muteEndTimeMs
        };
        await sock.addLabel('', payload);
        upsertLocalList(payload);
        return payload.deleted ? { id, deleted: true } : getList(id);
    };

    const deleteList = async (listId) => {
        return updateList(listId, { deleted: true, isActive: false });
    };

    const togglePresetList = async (presetOrType, isActive = true, opts = {}) => {
        const preset = resolvePreset(presetOrType);
        if (!preset) {
            throw new Error(`Unknown preset list: ${presetOrType}`);
        }
        const id = String(opts.id ?? preset.predefinedId);
        return updateList(id, {
            name: opts.name ?? preset.name,
            predefinedId: preset.predefinedId,
            type: preset.type,
            isActive: Boolean(isActive),
            deleted: false,
            color: opts.color ?? 0,
            orderIndex: opts.orderIndex
        });
    };

    const addChatToList = async (listId, chatJid) => {
        const id = String(listId);
        await sock.addChatLabel(chatJid, id);
        ensureChatSet(id).add(chatJid);
        if (lists.has(id)) {
            lists.get(id).chatIds = Array.from(ensureChatSet(id));
        }
        return { listId: id, chatJid, added: true };
    };

    const removeChatFromList = async (listId, chatJid) => {
        const id = String(listId);
        await sock.removeChatLabel(chatJid, id);
        ensureChatSet(id).delete(chatJid);
        if (lists.has(id)) {
            lists.get(id).chatIds = Array.from(ensureChatSet(id));
        }
        return { listId: id, chatJid, removed: true };
    };

    const addChatsToList = async (listId, chatJids = []) => {
        const results = [];
        for (const jid of chatJids) {
            results.push(await addChatToList(listId, jid));
        }
        return results;
    };

    const removeChatsFromList = async (listId, chatJids = []) => {
        const results = [];
        for (const jid of chatJids) {
            results.push(await removeChatFromList(listId, jid));
        }
        return results;
    };

    const reorderLists = async (sortedLabelIds = []) => {
        const ids = sortedLabelIds.map((v) => Number(v));
        await sock.chatModify({ reorderLabels: { sortedLabelIds: ids } }, '');
        order = ids.map(String);
        return { sortedLabelIds: ids };
    };

    const setFavorites = async (chatJids = []) => {
        const formatted = chatJids.map((item) => (
            typeof item === 'string'
                ? { id: item, isFavorite: true }
                : { id: item.id, isFavorite: item.isFavorite !== false }
        ));
        await sock.chatModify({ setFavorites: { favorites: formatted } }, '');
        favorites = formatted;
        return { favorites: formatted };
    };

    const getFavorites = () => [...favorites];

    const methods = {
        getLists,
        getList,
        createList,
        updateList,
        deleteList,
        togglePresetList,
        addChatToList,
        removeChatFromList,
        addChatsToList,
        removeChatsFromList,
        reorderLists,
        setFavorites,
        getFavorites
    };

    Object.assign(sock, methods);
    return methods;
};
