import type { WAMessage, WAMessageKey } from '../Types/Message.js';
import { type BinaryNode } from '../WABinary/index.js';
export declare const STATUS_BROADCAST_JID = "status@broadcast";
export declare const isStatusKey: (key: WAMessageKey) => boolean;
export declare const isStatusMessage: (message: WAMessage) => boolean;
/**
 * Poster jid to address receipts/reactions to. When the poster arrives as
 * an `@lid` participant with the phone-number jid alongside
 * (`participantAlt`), the server silently ignores receipts addressed to
 * the LID — the PN jid is the one that lands.
 */
export declare const statusPosterPn: (key: WAMessageKey) => string | undefined;
export type StatusReceiptTarget = {
    jid: typeof STATUS_BROADCAST_JID;
    participant: string;
    messageIds: string[];
};
/**
 * Group status keys by poster for read receipts. A status "seen" is a read
 * receipt addressed to `status@broadcast` with the poster as participant —
 * without the participant WhatsApp drops it and the poster never sees you.
 */
export declare const buildStatusReceiptTargets: (keys: WAMessageKey[]) => StatusReceiptTarget[];
export type StatusReactionContent = {
    react: {
        text: string;
        key: WAMessageKey;
    };
};
/**
 * Reaction content for a status post. Send it to `status@broadcast` with
 * `statusJidList: [posterJid]` so the reaction is fanned out to the poster;
 * `reactToStatus` on the socket wires both halves together.
 */
export declare const buildStatusReaction: (key: WAMessageKey, emoji: string) => StatusReactionContent;
export declare const statusPosterJid: (key: WAMessageKey) => string;
/**
 * WhatsApp now delivers some accounts' contact statuses as a top-level
 * `<status>` stanza instead of a `<message from="status@broadcast">`.
 * A socket with no `CB:status` handler never acks them, so the server
 * holds the statuses back and eventually cuts the stream (~50 min).
 * This builds the `status@broadcast` message shape library users already
 * handle in `messages.upsert` from that stanza. The poster is the
 * `participant` (often an `@lid`, with the phone-number jid in
 * `participant_pn`); `from` is `status@broadcast` itself. Returns
 * undefined when the stanza carries no usable id/poster — the caller
 * still acks it so the server stops holding it back.
 */
export declare const statusMessageFromStanza: (node: BinaryNode, me?: {
    id?: string;
    lid?: string;
}) => WAMessage | undefined;
//# sourceMappingURL=status-helpers.d.ts.map