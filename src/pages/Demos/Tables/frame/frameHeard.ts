import {maybe, Maybe} from '@ryandur/sand';
import {reducers} from '@components/store';
import {unions} from '@components/unions';
import {TableFacts, RowsFacts} from '../tableFacts';
import {TradesHeld, tradesHeld} from '../tradesHeld';
import {PressedNumber} from '../pressedNumber';
import {FrameHeardChange} from './frameHeardChange';

type TableHeard =
  | {readonly type: 'standingIn'}
  | {readonly type: 'stood'}
  | {readonly type: 'told'; readonly facts: TableFacts};

type FrameLoad = {readonly framed: Window};

export type FrameHeard = {
  readonly table: TableHeard;
  readonly rows?: RowsFacts;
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
  told: (heard, {facts}): FrameHeard => ({...heard, table: {type: 'told', facts}}),
  rowsTold: (heard, {facts}): FrameHeard => ({...heard, rows: facts}),
  tradesHeld: (heard, {trades}): FrameHeard => ({...heard, trades}),
  numberSaid: (heard, {said}): FrameHeard => ({...heard, said}),
  numberHeld: (heard, {held}): FrameHeard => ({...heard, held}),
  loaded: (heard, {framed}): FrameHeard => ({table: heard.table, load: {framed}})
});

const hasStood = ({table}: FrameHeard): boolean => unions.caseOf(table, {
  standingIn: (): boolean => false,
  stood: (): boolean => true,
  told: (): boolean => true
});

const tableFactsIn = ({table}: FrameHeard): Maybe<TableFacts> =>
  unions.someCaseOf(table, {told: ({facts}): TableFacts => facts});

const rowsFactsIn = ({rows}: FrameHeard): Maybe<RowsFacts> => maybe(rows);

const tradesIn = ({trades}: FrameHeard): TradesHeld => maybe(trades).orElse(tradesHeld.noneYet);

const saidIn = ({said}: FrameHeard): Maybe<string> => maybe(said);

const numberHeldIn = ({held}: FrameHeard): Maybe<PressedNumber> => maybe(held);

type FrameHeardModule = {
  initial: FrameHeard;
  reduce: (heard: FrameHeard, change: FrameHeardChange) => FrameHeard;
  hasStood: (heard: FrameHeard) => boolean;
  tableFactsIn: (heard: FrameHeard) => Maybe<TableFacts>;
  rowsFactsIn: (heard: FrameHeard) => Maybe<RowsFacts>;
  tradesIn: (heard: FrameHeard) => TradesHeld;
  saidIn: (heard: FrameHeard) => Maybe<string>;
  numberHeldIn: (heard: FrameHeard) => Maybe<PressedNumber>;
};

export const frameHeard: FrameHeardModule = {
  initial, reduce, hasStood, tableFactsIn, rowsFactsIn, tradesIn, saidIn, numberHeldIn
};
