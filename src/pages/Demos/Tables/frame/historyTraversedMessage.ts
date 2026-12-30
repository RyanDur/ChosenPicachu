import * as schema from 'schemawax';

export type HistoryTraversed = {readonly type: 'historyTraversed'};

const message: schema.Decoder<HistoryTraversed> = schema.object({required: {type: schema.literal('historyTraversed')}});

const heard = (posted: unknown): boolean => message.is(posted);

const telling = (): HistoryTraversed => ({type: 'historyTraversed'});

export const historyTraversedMessage = {heard, telling};
