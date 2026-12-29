import * as schema from 'schemawax';
import {maybe, Maybe} from '@ryandur/sand';
import {Sort} from '@components/DragSortableTable/model';
import {orderedBy} from './orderedBy';

export type OrderedBy = {readonly type: 'orderedBy'; readonly ordered?: string};

const message: schema.Decoder<OrderedBy> = schema.object({
  required: {type: schema.literal('orderedBy')},
  optional: {ordered: orderedBy.decoder}
});

const heard = (posted: unknown): Maybe<Maybe<Sort>> =>
  maybe(message.decode(posted)).map(({ordered}) => maybe(ordered).mBind(orderedBy.sortIn));

const telling = (ordering: Maybe<Sort>): OrderedBy => ordering.either(
  (sort): OrderedBy => ({type: 'orderedBy', ordered: orderedBy.writtenFrom(sort)}),
  (): OrderedBy => ({type: 'orderedBy'})
);

export const orderedByMessage = {heard, telling};
