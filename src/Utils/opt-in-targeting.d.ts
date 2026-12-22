/* supunfernando-vip-baileys — Maintained by Mr. Supun Fernando (https://supunofc.site). */
export interface OptInContact {
    jid: string;
    optedIn: boolean;
    tags?: string[];
}
export function filterOptInRecipients<T extends OptInContact>(contacts: T[], requiredTags?: string[]): T[];
