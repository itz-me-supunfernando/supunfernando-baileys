/* supunfernando-baileys — Maintained by Mr. Supun Fernando (https://supunofc.site). */
/* supunfernando-vip-baileys — Scheduled Call Links & Google/Outlook Calendar Invite Helper. */
import { Boom } from '../Foundation/boom.js';
import { CALL_AUDIO_PREFIX, CALL_VIDEO_PREFIX } from '../Defaults/index.js';

const toIcsUtc = (date) => new Date(date).toISOString().replace(/[-:]/g, '').replace(/\.\d{3}Z$/, 'Z');

const escapeIcs = (str) => String(str || '')
    .replace(/\\/g, '\\\\')
    .replace(/\r?\n/g, '\\n')
    .replace(/,/g, '\\,')
    .replace(/;/g, '\\;');

/**
 * Build an iCalendar (.ics) invite plus Google Calendar & Outlook Web quick-add links
 * for a WhatsApp Call Link.
 */
export const buildCalendarInvite = ({
    name = 'WhatsApp Call',
    description = '',
    startDate = new Date(Date.now() + 15 * 60 * 1000),
    endDate,
    joinLink = ''
} = {}) => {
    const start = startDate instanceof Date ? startDate : new Date(startDate);
    if (Number.isNaN(start.getTime())) {
        throw new Boom('Invalid startDate for calendar invite', { statusCode: 400 });
    }
    const end = endDate
        ? (endDate instanceof Date ? endDate : new Date(endDate))
        : new Date(start.getTime() + 60 * 60 * 1000);
    if (Number.isNaN(end.getTime())) {
        throw new Boom('Invalid endDate for calendar invite', { statusCode: 400 });
    }

    const fullDesc = [description, joinLink ? `Join WhatsApp Call: ${joinLink}` : '']
        .filter(Boolean)
        .join('\n\n');

    const startUtc = toIcsUtc(start);
    const endUtc = toIcsUtc(end);
    const uid = `wa-call-${Date.now()}-${Math.random().toString(36).slice(2, 8)}@supunfernando-vip-baileys`;

    const icsContent = [
        'BEGIN:VCALENDAR',
        'VERSION:2.0',
        'PRODID:-//supunfernando-vip-baileys//WhatsApp Call Scheduler//EN',
        'CALSCALE:GREGORIAN',
        'METHOD:PUBLISH',
        'BEGIN:VEVENT',
        `UID:${uid}`,
        `DTSTAMP:${toIcsUtc(new Date())}`,
        `DTSTART:${startUtc}`,
        `DTEND:${endUtc}`,
        `SUMMARY:${escapeIcs(name)}`,
        ...(fullDesc ? [`DESCRIPTION:${escapeIcs(fullDesc)}`] : []),
        ...(joinLink ? [`LOCATION:${escapeIcs(joinLink)}`, `URL:${joinLink}`] : []),
        'END:VEVENT',
        'END:VCALENDAR'
    ].join('\r\n');

    const googleParams = new URLSearchParams({
        action: 'TEMPLATE',
        text: name,
        dates: `${startUtc}/${endUtc}`,
        details: fullDesc,
        location: joinLink
    });
    const googleCalendarUrl = `https://calendar.google.com/calendar/render?${googleParams.toString()}`;

    const outlookParams = new URLSearchParams({
        path: '/calendar/action/compose',
        rru: 'addevent',
        subject: name,
        startdt: start.toISOString(),
        enddt: end.toISOString(),
        body: fullDesc,
        location: joinLink
    });
    const outlookCalendarUrl = `https://outlook.live.com/calendar/0/deeplink/compose?${outlookParams.toString()}`;

    return {
        icsContent,
        googleCalendarUrl,
        outlookCalendarUrl
    };
};

/**
 * Create a WhatsApp Call Link, send a native scheduled call Event message to `jid`,
 * and return Google Calendar / Outlook / .ics invite data.
 */
export const createScheduledCall = async (sock, jid, options = {}) => {
    if (!sock?.createCallLink || !sock?.sendMessage) {
        throw new Boom('createScheduledCall requires a connected Baileys socket', { statusCode: 400 });
    }
    if (!jid) {
        throw new Boom('jid is required for createScheduledCall', { statusCode: 400 });
    }

    const callType = options.callType === 'audio' ? 'audio' : 'video';
    const startDate = options.startDate ? new Date(options.startDate) : new Date(Date.now() + 15 * 60 * 1000);
    const endDate = options.endDate ? new Date(options.endDate) : new Date(startDate.getTime() + 60 * 60 * 1000);
    const name = options.name || 'Scheduled WhatsApp Call';
    const description = options.description || '';
    const startTimeSec = Math.floor(startDate.getTime() / 1000);

    const token = await sock.createCallLink(callType, { startTime: startTimeSec }, options.timeoutMs);
    const callLink = `${callType === 'audio' ? CALL_AUDIO_PREFIX : CALL_VIDEO_PREFIX}${token}`;

    const message = options.sendEvent === false
        ? null
        : await sock.sendMessage(jid, {
            event: {
                name,
                description,
                startDate,
                endDate,
                call: callType,
                isScheduleCall: true,
                extraGuestsAllowed: options.extraGuestsAllowed !== false
            }
        });

    const calendar = buildCalendarInvite({ name, description, startDate, endDate, joinLink: callLink });

    return {
        token,
        callType,
        callLink,
        message,
        ...calendar
    };
};
