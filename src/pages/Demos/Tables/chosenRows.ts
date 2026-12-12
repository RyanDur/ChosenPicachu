import * as schema from 'schemawax';
import {maybe, Maybe} from '@ryandur/sand';
import {rowOrder} from './rowOrder';

type RowsChosen = {readonly type: 'readerChose'; readonly chose: {readonly rows: string}};

const message: schema.Decoder<RowsChosen> = schema.object({
  required: {
    type: schema.literal('readerChose'),
    chose: schema.object({required: {rows: rowOrder.decoder}})
  }
});

const heard = (posted: unknown): Maybe<string> => maybe(message.decode(posted)).map(({chose}) => chose.rows);

export const chosenRows = {heard};
