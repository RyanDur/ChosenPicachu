import * as schema from 'schemawax';
import {is} from '@ryandur/sand';

export type RowsAsked = {readonly type: 'rowsAsked'};

const message: schema.Decoder<RowsAsked> = schema.object({required: {type: schema.literal('rowsAsked')}});

const heard = (posted: unknown): boolean => is(message.decode(posted));

const telling = (): RowsAsked => ({type: 'rowsAsked'});

export const rowsAskedMessage = {heard, telling};
