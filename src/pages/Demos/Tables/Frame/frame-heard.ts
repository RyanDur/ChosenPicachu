import {maybe, Maybe, nothing, some} from '@ryandur/sand';
import {TableTold} from '../table-told';
import {RowsTold} from '../rows-told';
import {FrameHeardChange} from './frame-heard-change';

type TableHeard =
  | {readonly kind: 'standingIn'}
  | {readonly kind: 'stood'}
  | {readonly kind: 'told'; readonly told: TableTold};

export type FrameHeard = {
  readonly table: TableHeard;
  readonly rows?: RowsTold;
};

const initial: FrameHeard = {table: {kind: 'standingIn'}};

const tableHeard = (table: TableHeard, change: FrameHeardChange): TableHeard => {
  switch (change.type) {
    case 'stood': return table.kind === 'standingIn' ? {kind: 'stood'} : table;
    case 'told': return {kind: 'told', told: change.told};
    case 'rowsTold': return table;
  }
};

const reduce = (heard: FrameHeard, change: FrameHeardChange): FrameHeard => ({
  ...heard,
  table: tableHeard(heard.table, change),
  ...change.type === 'rowsTold' ? {rows: change.told} : {}
});

const hasStood = ({table}: FrameHeard): boolean => table.kind !== 'standingIn';

const toldIn = ({table}: FrameHeard): Maybe<TableTold> => table.kind === 'told' ? some(table.told) : nothing();

const rowsIn = ({rows}: FrameHeard): Maybe<RowsTold> => maybe(rows);

type FrameHeardModule = {
  initial: FrameHeard;
  reduce: (heard: FrameHeard, change: FrameHeardChange) => FrameHeard;
  hasStood: (heard: FrameHeard) => boolean;
  toldIn: (heard: FrameHeard) => Maybe<TableTold>;
  rowsIn: (heard: FrameHeard) => Maybe<RowsTold>;
};

export const frameHeard: FrameHeardModule = {initial, reduce, hasStood, toldIn, rowsIn};
