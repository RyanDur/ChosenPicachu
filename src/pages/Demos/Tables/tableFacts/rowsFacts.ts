import {maybe} from '@ryandur/sand';
import {Arrangement} from '@components/DragSortableTable/model';
import {MarketState, marketReads} from '@components/market';
import {Measures} from '@components/market/lookbacks';

type OrderedBy = NonNullable<Arrangement['sort']>;

export type RowsFacts = {
  readonly held: readonly string[];
  readonly handed: readonly string[];
  readonly orderedBy?: OrderedBy;
};

const namesOf = (rows: readonly Measures[]): readonly string[] => rows.map(({lookback}) => lookback.display);

const of = (state: MarketState): RowsFacts => ({
  held: namesOf(marketReads.rowsAsMoved(state)),
  handed: namesOf(marketReads.rows(state)),
  ...maybe(state.arrangement.sort).map(orderedBy => ({orderedBy})).orElse({})
});

const namesAlike = (names: readonly string[], otherNames: readonly string[]): boolean =>
  names.length === otherNames.length && names.every((name, index) => name === otherNames[index]);

const orderedAlike = (orderedBy?: OrderedBy, otherOrderedBy?: OrderedBy): boolean =>
  orderedBy?.column === otherOrderedBy?.column && orderedBy?.direction === otherOrderedBy?.direction;

const alike = (facts: RowsFacts, otherFacts: RowsFacts): boolean =>
  namesAlike(facts.held, otherFacts.held) && namesAlike(facts.handed, otherFacts.handed)
  && orderedAlike(facts.orderedBy, otherFacts.orderedBy);

const orderOf = ({column, direction}: OrderedBy): string => `${column}, ${direction}`;

const heldWorded = (columns: readonly string[]) => ({held: rows}: RowsFacts): string =>
  `columns: ${columns.join(', ')}. Rows: ${rows.join(', ')}.`;

const arrangementWorded = (columns: readonly string[]) => (facts: RowsFacts): string =>
  `${heldWorded(columns)(facts)} Ordered by: ${maybe(facts.orderedBy).map(orderOf).orElse('no measure')}.`;

const handedWorded = (facts: RowsFacts): string => `${facts.handed.join(', ')}.`;

export const rowsFacts = {of, alike, heldWorded, arrangementWorded, handedWorded};
