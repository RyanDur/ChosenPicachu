import {maybe, Maybe} from '@ryandur/sand';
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
  readonly framed?: Window;
};

const initial: FrameHeard = {table: {kind: 'standingIn'}};

const reduce = (heard: FrameHeard, change: FrameHeardChange): FrameHeard => unions.caseOf(change, 'type', {
  stood: (): FrameHeard => unions.caseOf(heard.table, 'kind', {
    standingIn: (): FrameHeard => ({...heard, table: {kind: 'stood'}}),
    stood: (): FrameHeard => heard,
    told: (): FrameHeard => heard
  }),
  told: ({told}): FrameHeard => ({...heard, table: {kind: 'told', told}}),
  rowsTold: ({told}): FrameHeard => ({...heard, rows: told}),
  loaded: ({framed}): FrameHeard => ({table: heard.table, framed})
});

const hasStood = ({table}: FrameHeard): boolean => unions.caseOf(table, 'kind', {
  standingIn: (): boolean => false,
  stood: (): boolean => true,
  told: (): boolean => true
});

const toldIn = ({table}: FrameHeard): Maybe<TableTold> => unions.someCaseOf(table, 'kind', {told: ({told}): TableTold => told});

const rowsIn = ({rows}: FrameHeard): Maybe<RowsTold> => maybe(rows);

type FrameHeardModule = {
  initial: FrameHeard;
  reduce: (heard: FrameHeard, change: FrameHeardChange) => FrameHeard;
  hasStood: (heard: FrameHeard) => boolean;
  toldIn: (heard: FrameHeard) => Maybe<TableTold>;
  rowsIn: (heard: FrameHeard) => Maybe<RowsTold>;
};

export const frameHeard: FrameHeardModule = {initial, reduce, hasStood, toldIn, rowsIn};
