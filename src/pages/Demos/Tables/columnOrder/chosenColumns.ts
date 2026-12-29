import * as schema from 'schemawax';
import {maybe, Maybe} from '@ryandur/sand';
import {columnOrder} from './columnOrder';

export type ColumnsChosen = {readonly type: 'readerChose'; readonly chose: {readonly columns: string}};

const message: schema.Decoder<ColumnsChosen> = schema.object({
  required: {
    type: schema.literal('readerChose'),
    chose: schema.object({required: {columns: columnOrder.decoder}})
  }
});

const heard = (posted: unknown): Maybe<string> => maybe(message.decode(posted)).map(({chose}) => chose.columns);

const telling = (columns: string): ColumnsChosen => ({type: 'readerChose', chose: {columns}});

export const chosenColumns = {heard, telling};
