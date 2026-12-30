import * as schema from 'schemawax';
import {is} from '@ryandur/sand';

export type TradesAsked = {readonly type: 'tradesAsked'};

const message: schema.Decoder<TradesAsked> = schema.object({required: {type: schema.literal('tradesAsked')}});

const heard = (posted: unknown): boolean => is(message.decode(posted));

const telling = (): TradesAsked => ({type: 'tradesAsked'});

export const tradesAskedMessage = {heard, telling};
