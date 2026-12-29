import * as schema from 'schemawax';
import {maybe, Maybe} from '@ryandur/sand';
import {columnOrder} from './columnOrder';

type ColumnsMoved = {readonly type: 'columnsMoved'; readonly columns: string};

const message: schema.Decoder<ColumnsMoved> = schema.object({
  required: {type: schema.literal('columnsMoved'), columns: columnOrder.decoder}
});

const heard = (posted: unknown): Maybe<string> => maybe(message.decode(posted)).map(({columns}) => columns);

const telling = (columns: string): ColumnsMoved => ({type: 'columnsMoved', columns});

export const columnsMovedMessage = {heard, telling};
