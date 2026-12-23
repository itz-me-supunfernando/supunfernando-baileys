/* supunfernando-baileys — Maintained by Mr. Supun Fernando (https://supunofc.site). */
import { Boom } from '../Foundation/boom.js';
import { proto } from '../../WAProto/index.js';
import { getNativeFlowNameByButtonName } from './native-flow.js';

const MIXED_NATIVE_FLOW = 'mixed';
const MAX_QUICK_REPLY_BUTTONS = 10;
const MAX_CTA_BUTTONS = 3;

export const buildNativeFlowButton = button => {
    if (!button || typeof button !== 'object') {
        throw new Boom('Native flow button must be an object', { statusCode: 400 });
    }
    const type = button.type ?? button.name;
    if (!('type' in button) && button.buttonParamsJson !== undefined) {
        return {
            name: button.name,
            buttonParamsJson: typeof button.buttonParamsJson === 'string'
                ? button.buttonParamsJson
                : JSON.stringify(button.buttonParamsJson ?? {})
        };
    }
    switch (type) {
        case 'quick_reply':
            return {
                name: 'quick_reply',
                buttonParamsJson: JSON.stringify({
                    display_text: button.text ?? button.displayText ?? button.buttonText ?? 'Click',
                    id: button.id ?? button.buttonId ?? '',
                    ...(button.icon ? { icon: String(button.icon).toUpperCase() } : {})
                })
            };
        case 'cta_url':
            return {
                name: 'cta_url',
                buttonParamsJson: JSON.stringify({
                    display_text: button.text ?? button.displayText ?? button.buttonText ?? 'Visit',
                    url: button.url ?? button.displayUrl,
                    ...(button.merchantUrl ? { merchant_url: button.merchantUrl } : {}),
                    ...(button.useWebview !== undefined ? { webview_interaction: button.useWebview } : {}),
                    ...(button.icon ? { icon: String(button.icon).toUpperCase() } : {})
                })
            };
        case 'cta_call':
            return {
                name: 'cta_call',
                buttonParamsJson: JSON.stringify({
                    display_text: button.text ?? button.displayText ?? button.buttonText ?? 'Call',
                    phone_number: button.phoneNumber ?? button.phone ?? button.call,
                    ...(button.icon ? { icon: String(button.icon).toUpperCase() } : {})
                })
            };
        case 'cta_copy':
            return {
                name: 'cta_copy',
                buttonParamsJson: JSON.stringify({
                    display_text: button.text ?? button.displayText ?? button.buttonText ?? 'Copy',
                    copy_code: button.code ?? button.copyCode ?? button.couponCode ?? button.copy,
                    ...(button.id ? { id: button.id } : {}),
                    ...(button.icon ? { icon: String(button.icon).toUpperCase() } : {})
                })
            };
        case 'single_select':
            if (!Array.isArray(button.sections) || !button.sections.some(section => section.rows?.length)) {
                throw new Boom('single_select needs at least one row', { statusCode: 400 });
            }
            return {
                name: 'single_select',
                buttonParamsJson: JSON.stringify({
                    title: button.title ?? button.text ?? button.displayText ?? 'Select',
                    sections: button.sections.map(section => ({
                        title: section.title,
                        ...(section.highlightLabel ?? section.highlight_label ? { highlight_label: section.highlightLabel ?? section.highlight_label } : {}),
                        rows: section.rows.map(row => ({
                            header: row.header ?? '',
                            title: row.title,
                            description: row.description ?? '',
                            id: row.id ?? row.rowId
                        }))
                    })),
                    ...(button.icon ? { icon: String(button.icon).toUpperCase() } : {})
                })
            };
        case 'send_location':
            return {
                name: 'send_location',
                buttonParamsJson: JSON.stringify(
                    button.params ?? (button.text || button.displayText ? { display_text: button.text ?? button.displayText } : {})
                )
            };
        case 'cta_catalog':
            return {
                name: 'cta_catalog',
                buttonParamsJson: JSON.stringify(button.params ?? {
                    ...(button.text || button.displayText ? { display_text: button.text ?? button.displayText } : {}),
                    ...(button.businessPhoneNumber || button.businessPhone ? { business_phone_number: button.businessPhoneNumber ?? button.businessPhone } : {})
                })
            };
        case 'catalog_message':
            return {
                name: 'catalog_message',
                buttonParamsJson: JSON.stringify(button.params ?? {
                    ...(button.text || button.displayText ? { display_text: button.text ?? button.displayText } : {}),
                    ...(button.businessPhoneNumber ? { business_phone_number: button.businessPhoneNumber } : {}),
                    ...(button.thumbnailProductRetailerId ? { thumbnail_product_retailer_id: button.thumbnailProductRetailerId } : {})
                })
            };
        case 'galaxy_message':
            return {
                name: 'galaxy_message',
                buttonParamsJson: JSON.stringify(button.params ?? {
                    flow_message_version: button.flowMessageVersion ?? '3',
                    ...(button.flowToken !== undefined ? { flow_token: String(button.flowToken) } : {}),
                    ...(button.flowId !== undefined ? { flow_id: String(button.flowId) } : {}),
                    ...(button.text || button.displayText || button.flowCta ? { flow_cta: button.flowCta ?? button.text ?? button.displayText } : {}),
                    ...(button.flowAction ? { flow_action: button.flowAction } : {}),
                    ...(button.flowActionPayload ? { flow_action_payload: button.flowActionPayload } : {}),
                    ...(button.mode ? { mode: button.mode } : {})
                })
            };
        case 'open_webview':
        case 'message_with_link':
            return {
                name: type,
                buttonParamsJson: JSON.stringify(button.params ?? {
                    title: button.title ?? button.text ?? button.displayText,
                    link: button.link ?? (button.url ? { url: button.url } : {})
                })
            };
        case 'cta_app':
            return {
                name: 'cta_app',
                buttonParamsJson: JSON.stringify(button.params ?? {
                    display_text: button.text ?? button.displayText ?? 'Open App',
                    ...(button.appPackageName ? { app_package_name: button.appPackageName } : {}),
                    ...(button.androidAppUrl ? { android_app_url: button.androidAppUrl } : {}),
                    ...(button.iosAppUrl ? { ios_app_url: button.iosAppUrl } : {}),
                    ...(button.fallbackUrl ? { fallback_url: button.fallbackUrl } : {})
                })
            };
        case 'call_permission_request':
            return {
                name: 'call_permission_request',
                buttonParamsJson: JSON.stringify(button.params ?? (button.text || button.displayText ? { display_text: button.text ?? button.displayText } : {}))
            };
        case 'address_message':
            return {
                name: 'address_message',
                buttonParamsJson: JSON.stringify(button.params ?? {
                    ...(button.text || button.displayText ? { display_text: button.text ?? button.displayText } : {})
                })
            };
        case 'form_message':
            return {
                name: 'form_message',
                buttonParamsJson: JSON.stringify(button.params ?? {
                    ...(button.text || button.displayText ? { display_text: button.text ?? button.displayText } : {})
                })
            };
        case 'mpm':
            return {
                name: 'mpm',
                buttonParamsJson: JSON.stringify(button.params ?? {
                    ...(button.productId ? { product_id: button.productId } : {}),
                    ...(button.catalogId ? { catalog_id: button.catalogId } : {}),
                    ...(button.thumbnailProductRetailerId ? { thumbnail_product_retailer_id: button.thumbnailProductRetailerId } : {}),
                    ...(button.sections ? { sections: button.sections } : {})
                })
            };
        default:
            return {
                name: button.name ?? type,
                buttonParamsJson: button.buttonParamsJson !== undefined
                    ? (typeof button.buttonParamsJson === 'string' ? button.buttonParamsJson : JSON.stringify(button.buttonParamsJson))
                    : JSON.stringify(button.params ?? {})
            };
    }
};

const checkNativeFlowButtonGrouping = (buttons, logger) => {
    const first = buttons[0];
    if (!first) {
        return;
    }
    const firstIsQuickReply = first.name === 'quick_reply';
    const max = firstIsQuickReply ? MAX_QUICK_REPLY_BUTTONS : MAX_CTA_BUTTONS;
    const mixed = buttons.some(b => (b.name === 'quick_reply') !== firstIsQuickReply);
    if (mixed || buttons.length > max) {
        logger?.warn?.({ count: buttons.length, max, mixed }, 'native flow buttons break WhatsApp grouping rules; recipients may not see this message');
    }
};

const buildInteractiveHeader = async (header = {}, prepareMedia) => {
    const media = [header.image, header.video, header.document, header.location].filter(m => m !== undefined);
    if (media.length > 1) {
        throw new Boom('An interactive header can carry only one of image, video, document or location', {
            statusCode: 400
        });
    }
    const result = {
        title: header.title,
        subtitle: header.subtitle,
        hasMediaAttachment: media.length === 1
    };
    if (header.image) {
        result.imageMessage = (await prepareMedia({ image: header.image })).imageMessage;
    }
    else if (header.video) {
        result.videoMessage = (await prepareMedia({ video: header.video })).videoMessage;
    }
    else if (header.document) {
        if (!header.mimetype) {
            throw new Boom('A document header needs a mimetype', { statusCode: 400 });
        }
        result.documentMessage = (await prepareMedia({
            document: header.document,
            mimetype: header.mimetype,
            fileName: header.fileName
        })).documentMessage;
    }
    else if (header.location) {
        result.locationMessage = header.location;
    }
    else if (header.jpegThumbnail) {
        result.jpegThumbnail = header.jpegThumbnail;
    }
    return result;
};

export const buildInteractiveMessage = async (options, prepareMedia, logger) => {
    if (!!options.nativeFlow === !!options.carousel) {
        throw new Boom('Set exactly one of interactive.nativeFlow or interactive.carousel', { statusCode: 400 });
    }
    const message = {};
    if (options.header) {
        message.header = await buildInteractiveHeader(options.header, prepareMedia);
    }
    if (options.body !== undefined) {
        message.body = { text: options.body };
    }
    if (options.footer !== undefined) {
        message.footer = { text: options.footer };
    }
    if (options.nativeFlow) {
        const buttons = options.nativeFlow.buttons.map(buildNativeFlowButton);
        checkNativeFlowButtonGrouping(buttons, logger);
        message.nativeFlowMessage = {
            buttons,
            messageParamsJson: typeof options.nativeFlow.messageParamsJson === 'string'
                ? options.nativeFlow.messageParamsJson
                : options.nativeFlow.messageParamsJson
                    ? JSON.stringify(options.nativeFlow.messageParamsJson)
                    : undefined,
            messageVersion: options.nativeFlow.messageVersion ?? 1
        };
    }
    else if (options.carousel) {
        const { cards } = options.carousel;
        if (!cards.length) {
            throw new Boom('A carousel needs at least one card', { statusCode: 400 });
        }
        message.carouselMessage = {
            cards: await Promise.all(cards.map(async card => {
                const header = await buildInteractiveHeader(card.header, prepareMedia);
                if (!header.imageMessage && !header.videoMessage) {
                    throw new Boom('Each carousel card needs an image or video header', { statusCode: 400 });
                }
                const buttons = card.buttons.map(buildNativeFlowButton);
                checkNativeFlowButtonGrouping(buttons, logger);
                return {
                    header,
                    body: card.body !== undefined ? { text: card.body } : undefined,
                    footer: card.footer !== undefined ? { text: card.footer } : undefined,
                    nativeFlowMessage: { buttons, messageVersion: 1 }
                };
            })),
            carouselCardType: options.carousel.cardType,
            messageVersion: options.carousel.messageVersion ?? 1
        };
    }
    return message;
};

const buildHeaderMedia = async (header, prepareMedia) => {
    const count = [header.image, header.video, header.document, header.location].filter(m => m !== undefined).length;
    if (count > 1) {
        throw new Boom('A header can carry only one of image, video, document or location', { statusCode: 400 });
    }
    if (header.image) {
        return { type: 'IMAGE', media: { imageMessage: (await prepareMedia({ image: header.image })).imageMessage } };
    }
    if (header.video) {
        return { type: 'VIDEO', media: { videoMessage: (await prepareMedia({ video: header.video })).videoMessage } };
    }
    if (header.document) {
        if (!header.mimetype) {
            throw new Boom('A document header needs a mimetype', { statusCode: 400 });
        }
        const { documentMessage } = await prepareMedia({
            document: header.document,
            mimetype: header.mimetype,
            fileName: header.fileName
        });
        return { type: 'DOCUMENT', media: { documentMessage } };
    }
    if (header.location) {
        return { type: 'LOCATION', media: { locationMessage: header.location } };
    }
    return undefined;
};

export const buildButtonsMessage = async (options, prepareMedia) => {
    const message = {
        contentText: options.body,
        footerText: options.footer,
        buttons: buildReplyButtons(options.buttons),
        headerType: proto.Message.ButtonsMessage.HeaderType.EMPTY
    };
    const header = options.header && (await buildHeaderMedia(options.header, prepareMedia));
    if (header) {
        Object.assign(message, header.media);
        message.headerType = proto.Message.ButtonsMessage.HeaderType[header.type];
    }
    else if (options.header?.title) {
        message.text = options.header.title;
        message.headerType = proto.Message.ButtonsMessage.HeaderType.TEXT;
    }
    return message;
};

export const buildTemplateMessage = async (options, prepareMedia) => {
    const template = {
        hydratedContentText: options.body,
        hydratedFooterText: options.footer,
        hydratedButtons: buildTemplateButtons(options.buttons),
        templateId: options.templateId
    };
    const header = options.header && (await buildHeaderMedia(options.header, prepareMedia));
    if (header) {
        Object.assign(template, header.media);
    }
    else if (options.header?.title) {
        template.hydratedTitleText = options.header.title;
    }
    return { hydratedTemplate: template, hydratedFourRowTemplate: template, templateId: options.templateId };
};

export const buildListMessage = options => ({
    title: options.title,
    description: options.body ?? options.description,
    buttonText: options.buttonText,
    footerText: options.footer,
    listType: proto.Message.ListMessage.ListType.SINGLE_SELECT,
    sections: buildListSections(options.sections)
});

export const buildReplyButtons = buttons => {
    if (!buttons.length) {
        throw new Boom('buttons must not be empty', { statusCode: 400 });
    }
    return buttons.map(button => 'text' in button && 'id' in button
        ? {
            buttonId: button.id,
            buttonText: { displayText: button.text },
            type: proto.Message.ButtonsMessage.Button.Type.RESPONSE
        }
        : { type: proto.Message.ButtonsMessage.Button.Type.RESPONSE, ...button });
};

export const buildTemplateButtons = buttons => {
    if (!buttons.length) {
        throw new Boom('templateButtons must not be empty', { statusCode: 400 });
    }
    return buttons.map((button, index) => {
        if (!('type' in button)) {
            return { index, ...button };
        }
        switch (button.type) {
            case 'quick_reply':
                return { index, quickReplyButton: { displayText: button.text, id: button.id } };
            case 'url':
                return { index, urlButton: { displayText: button.text, url: button.url } };
            case 'call':
                return { index, callButton: { displayText: button.text, phoneNumber: button.phoneNumber } };
        }
    });
};

export const buildListSections = sections => {
    if (!sections.some(section => section.rows.length)) {
        throw new Boom('A list needs at least one row', { statusCode: 400 });
    }
    return sections.map(section => ({
        title: section.title,
        rows: section.rows.map(row => 'id' in row
            ? { rowId: row.id, title: row.title, description: row.description }
            : { rowId: row.rowId, title: row.title, description: row.description })
    }));
};

export const buildNativeFlowResponse = options => ({
    body: { text: options.body ?? '' },
    nativeFlowResponseMessage: {
        name: options.name,
        paramsJson: options.paramsJson ?? JSON.stringify(options.params ?? {}),
        version: options.version ?? 1
    }
});

const KNOWN_FLOW_NAMES = new Set([
    'review_and_pay',
    'payment_info',
    'review_order',
    'order_status',
    'payment_status',
    'payment_method',
    'open_webview',
    'message_with_link',
    'message_with_link_status',
    'cta_url',
    'cta_call',
    'quick_reply',
    'catalog_message',
    'cta_catalog',
    'cta_copy',
    'galaxy_message',
    'payment_reminder',
    'booking_confirmation',
    'booking_status',
    'call_permission_request',
    'payment_request',
    'api_signup',
    'inapp_signup',
    'cta_app',
    'form_message',
    'account_authentication_request',
    'address_message',
    'mpm'
]);

const nativeFlowByButtonName = name => {
    if (!name || !KNOWN_FLOW_NAMES.has(name)) {
        return MIXED_NATIVE_FLOW;
    }
    return getNativeFlowNameByButtonName(name) ?? MIXED_NATIVE_FLOW;
};

export const getNativeFlowName = content => {
    const interactive = content?.interactiveMessage;
    const buttons = interactive?.nativeFlowMessage?.buttons;
    if (buttons?.length) {
        const flows = new Set(buttons.map(btn => nativeFlowByButtonName(btn?.name)));
        return flows.size === 1 ? [...flows][0] : MIXED_NATIVE_FLOW;
    }
    const legacyButtons = content?.buttonsMessage?.buttons;
    if (legacyButtons?.length === 1 && legacyButtons[0].nativeFlowInfo?.name) {
        return nativeFlowByButtonName(legacyButtons[0].nativeFlowInfo.name);
    }
    if (interactive && !interactive.shopStorefrontMessage) {
        return MIXED_NATIVE_FLOW;
    }
    return undefined;
};

const unwrap = content => {
    for (let i = 0; i < 5 && content; i++) {
        const inner = content.ephemeralMessage ||
            content.viewOnceMessage ||
            content.viewOnceMessageV2 ||
            content.viewOnceMessageV2Extension ||
            content.documentWithCaptionMessage ||
            content.groupStatusMessage ||
            content.groupStatusMessageV2 ||
            content.deviceSentMessage;
        if (!inner?.message) {
            break;
        }
        content = inner.message;
    }
    return content;
};

export const getBizNodeForMessage = message => {
    const content = unwrap(message);
    if (!content) {
        return undefined;
    }
    if (content.listMessage) {
        const type = content.listMessage.listType === proto.Message.ListMessage.ListType.PRODUCT_LIST
            ? 'product_list'
            : 'single_select';
        return { tag: 'biz', attrs: {}, content: [{ tag: 'list', attrs: { type, v: '2' } }] };
    }
    const nativeFlowName = getNativeFlowName(content);
    if (nativeFlowName) {
        return {
            tag: 'biz',
            attrs: {},
            content: [
                {
                    tag: 'interactive',
                    attrs: { type: 'native_flow', v: '1' },
                    content: [{ tag: 'native_flow', attrs: { v: '9', name: nativeFlowName } }]
                }
            ]
        };
    }
    if (content.buttonsMessage) {
        return { tag: 'biz', attrs: {}, content: [{ tag: 'buttons', attrs: {} }] };
    }
    return undefined;
};

const isWebMessageInfo = value => value && typeof value === 'object' && ('key' in value || 'message' in value);

export const getInteractiveResponse = message => {
    if (!message) {
        return undefined;
    }
    const content = unwrap(isWebMessageInfo(message) ? message.message : message);
    if (!content) {
        return undefined;
    }
    const quoted = contextInfo => ({
        quotedId: contextInfo?.stanzaId ?? undefined,
        quotedParticipant: contextInfo?.participant ?? undefined
    });
    if (content.buttonsResponseMessage) {
        const res = content.buttonsResponseMessage;
        return {
            type: 'buttons',
            id: res.selectedButtonId ?? '',
            text: res.selectedDisplayText ?? '',
            ...quoted(res.contextInfo)
        };
    }
    if (content.templateButtonReplyMessage) {
        const res = content.templateButtonReplyMessage;
        return {
            type: 'template',
            id: res.selectedId ?? '',
            text: res.selectedDisplayText ?? '',
            index: res.selectedIndex ?? 0,
            carouselCardIndex: res.selectedCarouselCardIndex ?? undefined,
            ...quoted(res.contextInfo)
        };
    }
    if (content.listResponseMessage) {
        const res = content.listResponseMessage;
        return {
            type: 'list',
            id: res.singleSelectReply?.selectedRowId ?? '',
            title: res.title ?? '',
            description: res.description ?? undefined,
            ...quoted(res.contextInfo)
        };
    }
    if (content.interactiveResponseMessage) {
        const res = content.interactiveResponseMessage;
        const flow = res.nativeFlowResponseMessage;
        let params;
        try {
            params = flow?.paramsJson ? JSON.parse(flow.paramsJson) : undefined;
        }
        catch {
            params = undefined;
        }
        const id = params && typeof params === 'object' && typeof params.id === 'string'
            ? params.id
            : undefined;
        return {
            type: 'native_flow',
            name: flow?.name ?? '',
            version: flow?.version ?? undefined,
            paramsJson: flow?.paramsJson ?? undefined,
            params,
            id,
            text: res.body?.text ?? '',
            ...quoted(res.contextInfo)
        };
    }
    return undefined;
};
