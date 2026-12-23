/* supunfernando-baileys — Maintained by Mr. Supun Fernando (https://supunofc.site). */

export interface BusinessAiHandlerContext {
    text: string;
    msg: any;
    chatJid: string;
    sender: string;
    agent: BusinessAiSettings;
}

export type BusinessAiHandler = (ctx: BusinessAiHandlerContext) => Promise<string | null | undefined> | string | null | undefined;

export interface BusinessAiAgentConfig {
    enabled?: boolean;
    name?: string;
    instructions?: string;
    greeting?: string;
    handoffMessage?: string;
    handoffKeywords?: string[];
    autoReply?: boolean;
    replyInGroups?: boolean;
    syncLists?: boolean;
    cooldownMs?: number;
    handler?: BusinessAiHandler | null;
}

export interface BusinessAiSettings {
    enabled: boolean;
    name: string;
    instructions: string;
    greeting: string;
    handoffMessage: string;
    handoffKeywords: string[];
    autoReply: boolean;
    replyInGroups: boolean;
    syncLists: boolean;
    cooldownMs: number;
    hasHandler: boolean;
}

export interface BusinessAiAgentMethods {
    enableBusinessAiAgent: (opts?: boolean | BusinessAiAgentConfig) => BusinessAiSettings;
    disableBusinessAiAgent: () => BusinessAiSettings;
    setBusinessAiHandler: (handler: BusinessAiHandler | null) => BusinessAiSettings;
    updateBusinessAiSettings: (updates?: boolean | BusinessAiAgentConfig) => BusinessAiSettings;
    getBusinessAiSettings: () => BusinessAiSettings;
    markChatAiResponding: (chatJid: string, active?: boolean) => Promise<{ chatJid: string; active: boolean; listId?: string }>;
    handoffChatToHuman: (chatJid: string, opts?: { reason?: string; notify?: boolean; message?: string }) => Promise<{ handedOff: boolean; chatJid?: string; reason?: string; listId?: string }>;
    resumeChatAi: (chatJid: string) => Promise<{ resumed: boolean; chatJid: string; active: boolean; listId?: string }>;
    getAiAgentChats: () => { responding: string[]; handoff: string[] };
    isAiAgentMessage: (msg: any) => boolean;
}

export declare const isAiAgentMessage: (msg: any) => boolean;
export declare const normalizeBusinessAiAgentConfig: (raw?: boolean | BusinessAiAgentConfig) => Required<BusinessAiAgentConfig>;
export declare const attachBusinessAiAgent: (sock: any, socketConfig?: any) => BusinessAiAgentMethods;
