import {maybe, Maybe} from '@ryandur/sand';
import {reducers} from '@components/store';
import {unions} from '@components/unions';
import {TableTold} from '../toldByTheTable';
import {RowsTold} from '../rows-told';
import {TradesHeld, tradesHeld} from '../tradesHeld';
import {PressedNumber} from '../pressedNumber';
import {FrameHeardChange} from './frame-heard-change';

type TableHeard =
  | {readonly type: 'standingIn'}
  | {readonly type: 'stood'}
  | {readonly type: 'told'; readonly told: TableTold};

type FrameLoad = {readonly framed: Window};

export type FrameHeard = {
  readonly table: TableHeard;
  readonly rows?: RowsTold;
  readonly trades?: TradesHeld;
  readonly said?: string;
  readonly held?: PressedNumber;
  readonly load?: FrameLoad;
};

const initial: FrameHeard = {table: {type: 'standingIn'}};

const reduce = reducers.from<FrameHeard, FrameHeardChange>({
  stood: (heard): FrameHeard => unions.caseOf(heard.table, {
    standingIn: (): FrameHeard => ({...heard, table: {type: 'stood'}}),
    stood: (): FrameHeard => heard,
    told: (): FrameHeard => heard
  }),
  told: (heard, {told}): FrameHeard => ({...heard, table: {type: 'told', told}}),
  rowsTold: (heard, {told}): FrameHeard => ({...heard, rows: told}),
  tradesHeld: (heard, {told}): FrameHeard => ({...heard, trades: told}),
  numberSaid: (heard, {said}): FrameHeard => ({...heard, said}),
  numberHeld: (heard, {held}): FrameHeard => ({...heard, held}),
  loaded: (heard, {framed}): FrameHeard => ({table: heard.table, load: {framed}})
});

const hasStood = ({table}: FrameHeard): boolean => unions.caseOf(table, {
  standingIn: (): boolean => false,
  stood: (): boolean => true,
  told: (): boolean => true
});

const toldIn = ({table}: FrameHeard): Maybe<TableTold> => unions.someCaseOf(table, {told: ({told}): TableTold => told});

const rowsIn = ({rows}: FrameHeard): Maybe<RowsTold> => maybe(rows);

const tradesIn = ({trades}: FrameHeard): TradesHeld => maybe(trades).orElse(tradesHeld.noneYet);

const saidIn = ({said}: FrameHeard): Maybe<string> => maybe(said);

const numberHeldIn = ({held}: FrameHeard): Maybe<PressedNumber> => maybe(held);

type FrameHeardModule = {
  initial: FrameHeard;
  reduce: (heard: FrameHeard, change: FrameHeardChange) => FrameHeard;
  hasStood: (heard: FrameHeard) => boolean;
  toldIn: (heard: FrameHeard) => Maybe<TableTold>;
  rowsIn: (heard: FrameHeard) => Maybe<RowsTold>;
  tradesIn: (heard: FrameHeard) => TradesHeld;
  saidIn: (heard: FrameHeard) => Maybe<string>;
  numberHeldIn: (heard: FrameHeard) => Maybe<PressedNumber>;
};

export const frameHeard: FrameHeardModule = {
  initial, reduce, hasStood, toldIn, rowsIn, tradesIn, saidIn, numberHeldIn
};
