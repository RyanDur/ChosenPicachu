import * as schema from 'schemawax';
import {is} from '@ryandur/sand';

type Asked = {readonly type: 'rowsAsked'};

const message: schema.Decoder<Asked> = schema.object({required: {type: schema.literal('rowsAsked')}});

const heard = (posted: unknown): boolean => is(message.decode(posted));

const telling = (): Asked => ({type: 'rowsAsked'});

export const rowsAskedMessage = {heard, telling};
