import {maybe} from '@ryandur/sand';
import {Arrangement} from '@components/DragSortableTable/model';
import {MarketState, marketReads, Measures} from '@components/market';

type OrderedBy = NonNullable<Arrangement['sort']>;

export type RowsTold = {
  readonly held: readonly string[];
  readonly handed: readonly string[];
  readonly orderedBy?: OrderedBy;
};

const namesOf = (rows: readonly Measures[]): readonly string[] => rows.map(({lookback}) => lookback.display);

const of = (state: MarketState): RowsTold => ({
  held: namesOf(marketReads.rowsAsMoved(state)),
  handed: namesOf(marketReads.rows(state)),
  ...maybe(state.arrangement.sort).map(orderedBy => ({orderedBy})).orElse({})
});

const namesAlike = (names: readonly string[], otherNames: readonly string[]): boolean =>
  names.length === otherNames.length && names.every((name, index) => name === otherNames[index]);

const orderedAlike = (orderedBy?: OrderedBy, otherOrderedBy?: OrderedBy): boolean =>
  orderedBy?.column === otherOrderedBy?.column && orderedBy?.direction === otherOrderedBy?.direction;

const alike = (told: RowsTold, otherTold: RowsTold): boolean =>
  namesAlike(told.held, otherTold.held) && namesAlike(told.handed, otherTold.handed)
  && orderedAlike(told.orderedBy, otherTold.orderedBy);

const orderOf = ({column, direction}: OrderedBy): string => `${column}, ${direction}`;

const heldWorded = (columns: readonly string[]) => ({held: rows}: RowsTold): string =>
  `columns: ${columns.join(', ')}. Rows: ${rows.join(', ')}.`;

const arrangementWorded = (columns: readonly string[]) => (told: RowsTold): string =>
  `${heldWorded(columns)(told)} Ordered by: ${maybe(told.orderedBy).map(orderOf).orElse('no measure')}.`;

const handedWorded = (told: RowsTold): string => `${told.handed.join(', ')}.`;

export const rowsTold = {of, alike, heldWorded, arrangementWorded, handedWorded};
