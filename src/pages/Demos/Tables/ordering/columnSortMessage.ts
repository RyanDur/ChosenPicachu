import * as schema from 'schemawax';
import {maybe, Maybe} from '@ryandur/sand';
import {Sort} from '@components/DragSortableTable/model';
import {columnSort} from './columnSort';

export type ColumnSorted = {readonly type: 'columnSorted'; readonly ordered?: string};

const message: schema.Decoder<ColumnSorted> = schema.object({
  required: {type: schema.literal('columnSorted')},
  optional: {ordered: columnSort.decoder}
});

const heard = (posted: unknown): Maybe<Maybe<Sort>> =>
  maybe(message.decode(posted)).map(({ordered}) => maybe(ordered).mBind(columnSort.sortIn));

const telling = (ordering: Maybe<Sort>): ColumnSorted => ordering.either(
  (sort): ColumnSorted => ({type: 'columnSorted', ordered: columnSort.writtenFrom(sort)}),
  (): ColumnSorted => ({type: 'columnSorted'})
);

export const columnSortMessage = {heard, telling};
