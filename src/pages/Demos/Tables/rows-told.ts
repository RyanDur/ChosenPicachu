import {maybe} from '@ryandur/sand';
import {Arrangement} from '@components/DragSortableTable/model';
import {MarketState, marketReads, Measures} from '../Market';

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

const namesAlike = (some: readonly string[], others: readonly string[]): boolean =>
  some.length === others.length && some.every((name, index) => name === others[index]);

const orderedAlike = (some?: OrderedBy, others?: OrderedBy): boolean =>
  some?.column === others?.column && some?.direction === others?.direction;

const alike = (some: RowsTold, others: RowsTold): boolean =>
  namesAlike(some.held, others.held) && namesAlike(some.handed, others.handed)
  && orderedAlike(some.orderedBy, others.orderedBy);

const orderOf = ({column, direction}: OrderedBy): string => `${column}, ${direction}`;

const arrangementWorded = (columns: readonly string[]) => ({held: rows, orderedBy}: RowsTold): string =>
  `columns: ${columns.join(', ')}. Rows: ${rows.join(', ')}. Ordered by: ${
    maybe(orderedBy).map(orderOf).orElse('no measure')}.`;

const handed = (told: RowsTold): string => `${told.handed.join(', ')}.`;

export const rowsTold = {of, alike, arrangementWorded, handed};
