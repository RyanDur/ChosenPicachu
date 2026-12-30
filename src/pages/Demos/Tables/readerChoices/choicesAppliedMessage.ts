import * as schema from 'schemawax';
import {is} from '@ryandur/sand';

type Applied = {readonly type: 'readerChoseApplied'};

const message: schema.Decoder<Applied> = schema.object({required: {type: schema.literal('readerChoseApplied')}});

const heard = (posted: unknown): boolean => is(message.decode(posted));

const telling = (): Applied => ({type: 'readerChoseApplied'});

export const choicesAppliedMessage = {heard, telling};
