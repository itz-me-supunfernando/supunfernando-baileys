/* supunfernando-baileys — Maintained by Mr. Supun Fernando (https://supunofc.site). */
export interface GroupAdminLabelConfig {
    enabled?: boolean;
    labelId?: string;
    labelName?: string;
    labelColor?: number;
    autoCreateLabel?: boolean;
    labelMessages?: boolean;
    labelChats?: boolean;
    autoMemberLabel?: boolean;
    showAdminBadge?: boolean;
    memberLabelText?: string;
    includeOwnMessages?: boolean;
    annotateMessages?: boolean;
    metadataCacheTtlMs?: number;
}

export interface GroupAdminInfo {
    isAdmin: boolean;
    isSuperAdmin: boolean;
    role: 'superadmin' | 'admin' | null;
    participant: any;
}

export interface GroupAdminLabelMethods {
    isGroupAdmin: (groupJid: string, participantJid?: string | string[]) => Promise<GroupAdminInfo>;
    ensureAdminLabel: (opts?: {
        labelId?: string;
        labelName?: string;
        labelColor?: number;
        predefinedId?: number;
        force?: boolean;
    }) => Promise<{ id: string; name: string; color: number; created: boolean }>;
    labelAdminMessage: (groupJid: string, messageId: string, opts?: {
        participant?: string | string[];
        force?: boolean;
        labelId?: string;
        labelName?: string;
        labelColor?: number;
        autoCreateLabel?: boolean;
    }) => Promise<{ labeled: boolean; groupJid?: string; messageId?: string; labelId?: string; reason?: string }>;
    labelAdminChat: (groupJid: string, opts?: {
        labelId?: string;
        labelName?: string;
        labelColor?: number;
        autoCreateLabel?: boolean;
    }) => Promise<{ labeled: boolean; groupJid?: string; labelId?: string; reason?: string }>;
    syncGroupAdminMemberLabel: (groupJid: string, opts?: {
        memberLabelText?: string;
        showAdminBadge?: boolean;
        removeIfNotAdmin?: boolean;
    }) => Promise<{ updated: boolean; removed?: boolean; groupJid?: string; label?: string; showAdminBadge?: boolean; messageId?: string; reason?: string }>;
    enableGroupAdminLabel: (opts?: boolean | GroupAdminLabelConfig) => Required<GroupAdminLabelConfig>;
    disableGroupAdminLabel: () => Required<GroupAdminLabelConfig>;
    getGroupAdminLabelConfig: () => Required<GroupAdminLabelConfig>;
}

export declare const normalizeGroupAdminLabelConfig: (raw?: boolean | GroupAdminLabelConfig) => Required<GroupAdminLabelConfig>;
export declare const attachGroupAdminLabel: (sock: any, socketConfig?: any) => GroupAdminLabelMethods;
