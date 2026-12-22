/* supunfernando-baileys — Maintained by Mr. Supun Fernando (https://supunofc.site). */
import { areJidsSameUser, isJidGroup } from '../WABinary/jid-utils.js';

const MEMBER_LABEL_MAX_LENGTH = 30;
const DEFAULT_METADATA_TTL_MS = 5 * 60 * 1000;

export const normalizeGroupAdminLabelConfig = (raw) => {
    const isBoolTrue = raw === true;
    const obj = raw && typeof raw === 'object' ? raw : {};
    const labelName = String(obj.labelName ?? 'Admin');
    return {
        enabled: isBoolTrue ? true : Boolean(obj.enabled),
        labelId: String(obj.labelId ?? 'admin'),
        labelName,
        labelColor: typeof obj.labelColor === 'number' ? obj.labelColor : 0,
        autoCreateLabel: obj.autoCreateLabel !== false,
        labelMessages: obj.labelMessages !== false,
        labelChats: Boolean(obj.labelChats),
        autoMemberLabel: isBoolTrue ? true : Boolean(obj.autoMemberLabel),
        showAdminBadge: obj.showAdminBadge !== false,
        memberLabelText: obj.memberLabelText !== undefined
            ? String(obj.memberLabelText).slice(0, MEMBER_LABEL_MAX_LENGTH)
            : '',
        includeOwnMessages: obj.includeOwnMessages !== false,
        annotateMessages: obj.annotateMessages !== false,
        metadataCacheTtlMs: typeof obj.metadataCacheTtlMs === 'number' && obj.metadataCacheTtlMs > 0
            ? obj.metadataCacheTtlMs
            : DEFAULT_METADATA_TTL_MS
    };
};

const toJidCandidates = (sock, participantJid) => {
    if (Array.isArray(participantJid)) {
        return participantJid.filter(Boolean);
    }
    if (participantJid) {
        return [participantJid];
    }
    const me = sock?.authState?.creds?.me;
    return [me?.id, me?.lid].filter(Boolean);
};

const participantMatches = (participant, candidates) => {
    if (!participant || !candidates.length) {
        return false;
    }
    const pJids = [participant.id, participant.lid, participant.phoneNumber, participant.pn].filter(Boolean);
    return pJids.some((pJid) => candidates.some((cJid) => areJidsSameUser(pJid, cJid)));
};

const getSenderCandidates = (sock, msg) => {
    if (msg?.key?.fromMe) {
        return toJidCandidates(sock);
    }
    return [msg?.key?.participant, msg?.key?.participantAlt, msg?.participant].filter(Boolean);
};

/**
 * Attach Group Admin Label helpers and optional automatic labeling to a Baileys socket.
 */
export const attachGroupAdminLabel = (sock, socketConfig = {}) => {
    let state = normalizeGroupAdminLabelConfig(socketConfig.groupAdminLabel);
    const logger = socketConfig.logger || sock.logger;
    const metadataCache = new Map();
    const inflightMetadata = new Map();
    const ensuredLabels = new Set();
    const inflightEnsureLabels = new Map();
    const labeledChats = new Set();
    const syncedMemberLabelGroups = new Set();

    const getGroupMetadata = async (groupJid) => {
        if (!isJidGroup(groupJid)) {
            return undefined;
        }
        if (typeof socketConfig.cachedGroupMetadata === 'function') {
            try {
                const external = await socketConfig.cachedGroupMetadata(groupJid);
                if (external?.participants?.length) {
                    return external;
                }
            }
            catch (err) {
                logger?.debug?.({ err, groupJid }, 'cachedGroupMetadata lookup failed for admin label');
            }
        }
        const cached = metadataCache.get(groupJid);
        if (cached && cached.expiresAt > Date.now()) {
            return cached.data;
        }
        if (inflightMetadata.has(groupJid)) {
            return inflightMetadata.get(groupJid);
        }
        if (typeof sock.groupMetadata !== 'function') {
            return undefined;
        }
        const promise = sock.groupMetadata(groupJid)
            .then((meta) => {
                if (meta) {
                    metadataCache.set(groupJid, {
                        data: meta,
                        expiresAt: Date.now() + state.metadataCacheTtlMs
                    });
                }
                return meta;
            })
            .catch((err) => {
                logger?.debug?.({ err, groupJid }, 'groupMetadata fetch failed for admin label');
                return undefined;
            })
            .finally(() => {
                inflightMetadata.delete(groupJid);
            });
        inflightMetadata.set(groupJid, promise);
        return promise;
    };

    const isGroupAdmin = async (groupJid, participantJid) => {
        const empty = { isAdmin: false, isSuperAdmin: false, role: null, participant: null };
        if (!isJidGroup(groupJid)) {
            return empty;
        }
        const candidates = toJidCandidates(sock, participantJid);
        if (!candidates.length) {
            return empty;
        }
        const meta = await getGroupMetadata(groupJid);
        const participant = meta?.participants?.find((p) => participantMatches(p, candidates));
        if (!participant) {
            return empty;
        }
        const isSuperAdmin = participant.admin === 'superadmin';
        const isAdmin = isSuperAdmin || participant.admin === 'admin';
        return {
            isAdmin,
            isSuperAdmin,
            role: isSuperAdmin ? 'superadmin' : (isAdmin ? 'admin' : null),
            participant
        };
    };

    const ensureAdminLabel = async (opts = {}) => {
        const labelId = String(opts.labelId ?? state.labelId);
        const labelName = String(opts.labelName ?? state.labelName);
        const labelColor = typeof opts.labelColor === 'number' ? opts.labelColor : state.labelColor;
        const key = `${labelId}:${labelName}:${labelColor}`;
        if (!opts.force && ensuredLabels.has(key)) {
            return { id: labelId, name: labelName, color: labelColor, created: false };
        }
        if (typeof sock.addLabel !== 'function') {
            return { id: labelId, name: labelName, color: labelColor, created: false };
        }
        if (!opts.force && inflightEnsureLabels.has(key)) {
            return inflightEnsureLabels.get(key);
        }
        const promise = sock.addLabel('', {
            id: labelId,
            name: labelName,
            color: labelColor,
            predefinedId: opts.predefinedId,
            deleted: false
        }).then(() => {
            ensuredLabels.add(key);
            return { id: labelId, name: labelName, color: labelColor, created: true };
        }).finally(() => {
            inflightEnsureLabels.delete(key);
        });
        inflightEnsureLabels.set(key, promise);
        return promise;
    };

    const labelAdminMessage = async (groupJid, messageId, opts = {}) => {
        if (!isJidGroup(groupJid) || !messageId) {
            return { labeled: false, reason: 'invalid-target' };
        }
        if (!opts.force && opts.participant) {
            const adminInfo = await isGroupAdmin(groupJid, opts.participant);
            if (!adminInfo.isAdmin) {
                return { labeled: false, reason: 'not-admin' };
            }
        }
        const labelId = String(opts.labelId ?? state.labelId);
        if (opts.autoCreateLabel ?? state.autoCreateLabel) {
            await ensureAdminLabel({
                labelId,
                labelName: opts.labelName ?? state.labelName,
                labelColor: opts.labelColor ?? state.labelColor
            });
        }
        if (typeof sock.addMessageLabel !== 'function') {
            return { labeled: false, reason: 'unsupported' };
        }
        await sock.addMessageLabel(groupJid, messageId, labelId);
        return { labeled: true, groupJid, messageId, labelId };
    };

    const labelAdminChat = async (groupJid, opts = {}) => {
        if (!isJidGroup(groupJid)) {
            return { labeled: false, reason: 'invalid-target' };
        }
        const labelId = String(opts.labelId ?? state.labelId);
        if (opts.autoCreateLabel ?? state.autoCreateLabel) {
            await ensureAdminLabel({
                labelId,
                labelName: opts.labelName ?? state.labelName,
                labelColor: opts.labelColor ?? state.labelColor
            });
        }
        if (typeof sock.addChatLabel !== 'function') {
            return { labeled: false, reason: 'unsupported' };
        }
        await sock.addChatLabel(groupJid, labelId);
        labeledChats.add(groupJid);
        return { labeled: true, groupJid, labelId };
    };

    const syncGroupAdminMemberLabel = async (groupJid, opts = {}) => {
        if (!isJidGroup(groupJid)) {
            return { updated: false, reason: 'invalid-target' };
        }
        const adminInfo = await isGroupAdmin(groupJid);
        if (!adminInfo.isAdmin) {
            if (opts.removeIfNotAdmin && typeof sock.removeMemberLabel === 'function') {
                syncedMemberLabelGroups.delete(groupJid);
                await sock.removeMemberLabel(groupJid);
                return { updated: true, removed: true, groupJid, label: '' };
            }
            return { updated: false, reason: 'not-admin', groupJid };
        }
        if (typeof sock.updateMemberLabel !== 'function') {
            return { updated: false, reason: 'unsupported', groupJid };
        }
        const text = String(opts.memberLabelText ?? state.memberLabelText ?? '').slice(0, MEMBER_LABEL_MAX_LENGTH);
        const showAdminBadge = opts.showAdminBadge ?? state.showAdminBadge ?? true;
        const res = await sock.updateMemberLabel(groupJid, text, { showAdminBadge });
        syncedMemberLabelGroups.add(groupJid);
        return {
            updated: true,
            groupJid,
            label: res?.label ?? text,
            showAdminBadge: res?.showAdminBadge ?? showAdminBadge,
            messageId: res?.messageId
        };
    };

    const handleUpsert = async ({ messages = [] } = {}) => {
        const shouldAnnotate = state.annotateMessages || state.enabled;
        if (!shouldAnnotate && !state.enabled) {
            return;
        }
        for (const msg of messages) {
            const groupJid = msg?.key?.remoteJid;
            if (!isJidGroup(groupJid)) {
                continue;
            }
            const senderCandidates = getSenderCandidates(sock, msg);
            if (!senderCandidates.length) {
                continue;
            }
            const adminInfo = await isGroupAdmin(groupJid, senderCandidates);
            if (shouldAnnotate) {
                msg.adminLabel = adminInfo.isAdmin
                    ? {
                        isAdmin: true,
                        isSuperAdmin: adminInfo.isSuperAdmin,
                        role: adminInfo.role,
                        label: state.labelName,
                        labelId: state.labelId
                    }
                    : {
                        isAdmin: false,
                        isSuperAdmin: false,
                        role: null,
                        label: null,
                        labelId: null
                    };
            }
            if (!adminInfo.isAdmin) {
                continue;
            }
            sock.ev?.emit?.('group.admin-message', {
                msg,
                groupJid,
                senderJid: senderCandidates[0],
                role: adminInfo.role,
                isSuperAdmin: adminInfo.isSuperAdmin,
                label: state.labelName,
                labelId: state.labelId
            });
            if (!state.enabled) {
                continue;
            }
            if (!state.includeOwnMessages && msg.key?.fromMe) {
                continue;
            }
            if (state.labelMessages && msg.key?.id) {
                labelAdminMessage(groupJid, msg.key.id, { force: true }).catch((err) => {
                    logger?.debug?.({ err, groupJid, messageId: msg.key?.id }, 'auto addMessageLabel for group admin failed');
                });
            }
            if (state.labelChats && !labeledChats.has(groupJid)) {
                labeledChats.add(groupJid);
                labelAdminChat(groupJid).catch((err) => {
                    labeledChats.delete(groupJid);
                    logger?.debug?.({ err, groupJid }, 'auto addChatLabel for group admin failed');
                });
            }
            if (state.autoMemberLabel && !syncedMemberLabelGroups.has(groupJid)) {
                syncedMemberLabelGroups.add(groupJid);
                syncGroupAdminMemberLabel(groupJid).catch((err) => {
                    syncedMemberLabelGroups.delete(groupJid);
                    logger?.debug?.({ err, groupJid }, 'auto updateMemberLabel for group admin failed');
                });
            }
        }
    };

    const handleParticipantsUpdate = async ({ id, participants = [], action } = {}) => {
        if (!isJidGroup(id)) {
            return;
        }
        metadataCache.delete(id);
        if (!state.enabled || !state.autoMemberLabel) {
            return;
        }
        const meCandidates = toJidCandidates(sock);
        const affectsMe = participants.some((p) => {
            const pId = typeof p === 'string' ? p : (p?.id || p?.lid || p?.phoneNumber);
            return pId && meCandidates.some((m) => areJidsSameUser(pId, m));
        });
        if (!affectsMe) {
            return;
        }
        if (action === 'promote') {
            syncGroupAdminMemberLabel(id).catch((err) => {
                logger?.debug?.({ err, groupJid: id }, 'auto updateMemberLabel on promote failed');
            });
        }
        else if (action === 'demote' && typeof sock.removeMemberLabel === 'function') {
            syncedMemberLabelGroups.delete(id);
            sock.removeMemberLabel(id).catch((err) => {
                logger?.debug?.({ err, groupJid: id }, 'auto removeMemberLabel on demote failed');
            });
        }
    };

    const handleGroupsUpdate = (updates = []) => {
        for (const update of updates) {
            if (update?.id) {
                metadataCache.delete(update.id);
            }
        }
    };

    sock.ev?.on?.('messages.upsert', handleUpsert);
    sock.ev?.on?.('group-participants.update', handleParticipantsUpdate);
    sock.ev?.on?.('groups.update', handleGroupsUpdate);

    const methods = {
        isGroupAdmin,
        ensureAdminLabel,
        labelAdminMessage,
        labelAdminChat,
        syncGroupAdminMemberLabel,
        enableGroupAdminLabel: (opts = {}) => {
            state = normalizeGroupAdminLabelConfig({ ...state, ...(opts === true ? {} : opts), enabled: true });
            return state;
        },
        disableGroupAdminLabel: () => {
            state = { ...state, enabled: false };
            return state;
        },
        getGroupAdminLabelConfig: () => ({ ...state })
    };

    Object.assign(sock, methods);
    return methods;
};
