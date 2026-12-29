import * as schema from 'schemawax';
import {maybe, Maybe} from '@ryandur/sand';
import {rowOrder} from './rowOrder';

type RowsMoved = {readonly type: 'rowsMoved'; readonly rows: string};

const message: schema.Decoder<RowsMoved> = schema.object({
  required: {type: schema.literal('rowsMoved'), rows: rowOrder.decoder}
});

const heard = (posted: unknown): Maybe<string> => maybe(message.decode(posted)).map(({rows}) => rows);

const telling = (rows: string): RowsMoved => ({type: 'rowsMoved', rows});

export const rowsMovedMessage = {heard, telling};
