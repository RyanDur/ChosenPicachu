import * as schema from 'schemawax';

export type SharesForgotten = {readonly type: 'sharesForgotten'};

const message: schema.Decoder<SharesForgotten> = schema.object({required: {type: schema.literal('sharesForgotten')}});

const heard = (posted: unknown): boolean => message.is(posted);

const telling = (): SharesForgotten => ({type: 'sharesForgotten'});

export const sharesForgottenMessage = {heard, telling};
