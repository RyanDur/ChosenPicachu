import * as schema from 'schemawax';
import {is} from '@ryandur/sand';

type Applied = {readonly type: 'readerChoseApplied'};

const message: schema.Decoder<Applied> = schema.object({required: {type: schema.literal('readerChoseApplied')}});

const heard = (data: unknown): boolean => is(message.decode(data));

const telling = (): Applied => ({type: 'readerChoseApplied'});

export const choicesAppliedMessage = {heard, telling};
