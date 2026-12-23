import type { AnyMediaMessageContent, MiscMessageGenerationOptions, WAMessage, WAMessageKey } from '../Types/index.js';

export type PollVoteOptionSummary = {
    name: string;
    voters: string[];
    votes: number;
    percent: number;
};

export type TimedPollResult = {
    pollKey: WAMessageKey;
    pollName: string;
    total: number;
    options: PollVoteOptionSummary[];
    winners: string[];
};

export type TimedPollOptions = {
    closeAfter: number | string | Date;
    selectableCount?: number;
    showVoters?: boolean;
    onClose?: (result: TimedPollResult) => void | Promise<void>;
};

export type ImagePollOption = {
    text: string;
    image: AnyMediaMessageContent extends { image: infer T } ? T : any;
};

export type ImagePollInput = {
    name: string;
    selectableCount?: number;
    options: ImagePollOption[];
};

export type PaginateOptions<T = any> = {
    perPage?: number;
    title?: string;
    footer?: string;
    empty?: string;
    prevText?: string;
    nextText?: string;
    format?: (item: T, index: number) => string;
    who?: 'sender' | 'anyone' | 'admins' | ((sender: any, msg: WAMessage) => boolean | Promise<boolean>);
    ttlMs?: number;
    denied?: string;
    expired?: string;
};

export declare const parseDuration: (value: number | string) => number;
export declare const summarizeVotes: (pollKey: WAMessageKey, pollName: string, votes: Array<{ name: string; voters: string[] }>) => TimedPollResult;
export declare const formatResult: (result: TimedPollResult, showVoters?: boolean) => string;

export declare const makePollQuizExtras: (sock: any, config?: any) => {
    sendPoll: (jid: string, name: string, values: string[], poll?: Record<string, any>, options?: MiscMessageGenerationOptions) => Promise<WAMessage | undefined>;
    getPollVotes: (pollKey: WAMessageKey | string) => { pollKey: WAMessageKey; pollName: string; votes: Array<{ name: string; voters: string[] }> } | undefined;
    sendQuiz: (jid: string, name: string, values: string[], correctAnswer: string | number, options?: MiscMessageGenerationOptions) => Promise<WAMessage | undefined>;
    getQuizResult: (pollKey: WAMessageKey | string) => { pollKey: WAMessageKey; pollName: string; correct: string; right: string[]; wrong: string[]; votes: Array<{ name: string; voters: string[] }> } | undefined;
    sendTimedPoll: (jid: string, name: string, values: string[], opts: TimedPollOptions, options?: MiscMessageGenerationOptions) => Promise<{ message: WAMessage; closesAt: Date; cancel: () => boolean }>;
    openPolls: () => Array<{ id: string; jid: string; name: string; closesAt: Date }>;
    sendImagePoll: (jid: string, poll: ImagePollInput, options?: MiscMessageGenerationOptions) => Promise<{ album: any; poll: WAMessage | undefined }>;
    paginate: <T = any>(msg: WAMessage, items: T[], options?: PaginateOptions<T>) => Promise<WAMessage | undefined>;
    disableButtons: (msg: WAMessage, text?: string) => Promise<boolean>;
};
