/* supunfernando-baileys — Maintained by Mr. Supun Fernando (https://supunofc.site). */

export declare const ChatListType: {
    readonly NONE: 0;
    readonly UNREAD: 1;
    readonly GROUPS: 2;
    readonly FAVORITES: 3;
    readonly PREDEFINED: 4;
    readonly CUSTOM: 5;
    readonly COMMUNITY: 6;
    readonly SERVER_ASSIGNED: 7;
    readonly DRAFTED: 8;
    readonly AI_HANDOFF: 9;
    readonly CHANNELS: 10;
    readonly AI_RESPONDING: 11;
    readonly ARCHIVED: 12;
    readonly LOCKED: 13;
    readonly INVITES: 14;
    readonly THIRD_PARTY: 15;
};

export type PresetListName = 'unread' | 'groups' | 'favorites' | 'community' | 'drafted' | 'channels' | 'archived' | 'locked';

export interface ChatListItem {
    id: string;
    name: string;
    color?: number;
    predefinedId?: number | string;
    deleted?: boolean;
    orderIndex?: number;
    isActive?: boolean;
    type?: number;
    isImmutable?: boolean;
    muteEndTimeMs?: number | string;
    chatIds: string[];
}

export interface ChatListsMethods {
    getLists: () => ChatListItem[];
    getList: (listId: string | number) => ChatListItem | undefined;
    createList: (name: string, opts?: {
        id?: string | number;
        color?: number;
        predefinedId?: number;
        orderIndex?: number;
        isActive?: boolean;
        type?: number;
        isImmutable?: boolean;
        chatIds?: string[];
    }) => Promise<ChatListItem | undefined>;
    updateList: (listId: string | number, updates?: Partial<ChatListItem>) => Promise<ChatListItem | { id: string; deleted: boolean } | undefined>;
    deleteList: (listId: string | number) => Promise<{ id: string; deleted: boolean }>;
    togglePresetList: (presetOrType: PresetListName | number, isActive?: boolean, opts?: { id?: string | number; name?: string; color?: number; orderIndex?: number }) => Promise<ChatListItem | undefined>;
    addChatToList: (listId: string | number, chatJid: string) => Promise<{ listId: string; chatJid: string; added: boolean }>;
    removeChatFromList: (listId: string | number, chatJid: string) => Promise<{ listId: string; chatJid: string; removed: boolean }>;
    addChatsToList: (listId: string | number, chatJids: string[]) => Promise<Array<{ listId: string; chatJid: string; added: boolean }>>;
    removeChatsFromList: (listId: string | number, chatJids: string[]) => Promise<Array<{ listId: string; chatJid: string; removed: boolean }>>;
    reorderLists: (sortedLabelIds: Array<string | number>) => Promise<{ sortedLabelIds: number[] }>;
    setFavorites: (chatJids: Array<string | { id: string; isFavorite?: boolean }>) => Promise<{ favorites: Array<{ id: string; isFavorite: boolean }> }>;
    getFavorites: () => Array<{ id: string; isFavorite: boolean }>;
}

export declare const attachChatLists: (sock: any) => ChatListsMethods;
