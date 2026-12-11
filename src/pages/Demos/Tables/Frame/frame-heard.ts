import {maybe, Maybe, nothing, some} from '@ryandur/sand';
import {unions} from '@components/unions';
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

const reduce = (heard: FrameHeard, change: FrameHeardChange): FrameHeard => unions.caseOf(change, 'type', {
  stood: (): FrameHeard => heard.table.kind === 'standingIn' ? {...heard, table: {kind: 'stood'}} : heard,
  told: ({told}): FrameHeard => ({...heard, table: {kind: 'told', told}}),
  rowsTold: ({told}): FrameHeard => ({...heard, rows: told})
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
