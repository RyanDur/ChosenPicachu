import * as schema from 'schemawax';
import {maybe, Maybe} from '@ryandur/sand';
import {columnShares} from './columnShares';

type ColumnsResized = {readonly type: 'columnsResized'; readonly shares: string};

const message: schema.Decoder<ColumnsResized> = schema.object({
  required: {type: schema.literal('columnsResized'), shares: columnShares.decoder}
});

const heard = (posted: unknown): Maybe<string> => maybe(message.decode(posted)).map(({shares}) => shares);

const telling = (shares: string): ColumnsResized => ({type: 'columnsResized', shares});

export const columnsResizedMessage = {heard, telling};
