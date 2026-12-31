import {maybe, Maybe} from '@ryandur/sand';
import {reducers} from '@components/store';
import {unions} from '@components/unions';
import {TableFacts, RowsFacts} from '../tableFacts';
import {TradesFacts, tradesFacts} from '../tradesFacts';
import {PressedNumber} from '../pressedNumber';
import {FrameFactsChange} from './frameFactsChange';

type TableReadiness =
  | {readonly type: 'standingIn'}
  | {readonly type: 'stood'}
  | {readonly type: 'told'; readonly facts: TableFacts};

export type FrameLoad = {readonly framed: Window};

export type FrameFacts = {
  readonly table: TableReadiness;
  readonly rows?: RowsFacts;
  readonly trades?: TradesFacts;
  readonly said?: string;
  readonly held?: PressedNumber;
  readonly load?: FrameLoad;
};

const initial: FrameFacts = {table: {type: 'standingIn'}};

const reduce = reducers.from<FrameFacts, FrameFactsChange>({
  stood: (state): FrameFacts => unions.caseOf(state.table, {
    standingIn: (): FrameFacts => ({...state, table: {type: 'stood'}}),
    stood: (): FrameFacts => state,
    told: (): FrameFacts => state
  }),
  told: (state, {facts}): FrameFacts => ({...state, table: {type: 'told', facts}}),
  rowsTold: (state, {facts}): FrameFacts => ({...state, rows: facts}),
  tradesHeld: (state, {trades}): FrameFacts => ({...state, trades}),
  numberSaid: (state, {said}): FrameFacts => ({...state, said}),
  numberHeld: (state, {held}): FrameFacts => ({...state, held}),
  loaded: (state, {framed}): FrameFacts => ({table: state.table, load: {framed}})
});

const hasStood = ({table}: FrameFacts): boolean => unions.caseOf(table, {
  standingIn: (): boolean => false,
  stood: (): boolean => true,
  told: (): boolean => true
});

const tableIn = ({table}: FrameFacts): Maybe<TableFacts> =>
  unions.someCaseOf(table, {told: ({facts}): TableFacts => facts});

const rowsIn = ({rows}: FrameFacts): Maybe<RowsFacts> => maybe(rows);

const tradesIn = ({trades}: FrameFacts): TradesFacts => maybe(trades).orElse(tradesFacts.noneYet);

const saidIn = ({said}: FrameFacts): Maybe<string> => maybe(said);

const numberHeldIn = ({held}: FrameFacts): Maybe<PressedNumber> => maybe(held);

type FrameFactsModule = {
  initial: FrameFacts;
  reduce: (state: FrameFacts, change: FrameFactsChange) => FrameFacts;
  hasStood: (state: FrameFacts) => boolean;
  tableIn: (state: FrameFacts) => Maybe<TableFacts>;
  rowsIn: (state: FrameFacts) => Maybe<RowsFacts>;
  tradesIn: (state: FrameFacts) => TradesFacts;
  saidIn: (state: FrameFacts) => Maybe<string>;
  numberHeldIn: (state: FrameFacts) => Maybe<PressedNumber>;
};

export const frameFacts: FrameFactsModule = {
  initial, reduce, hasStood, tableIn, rowsIn, tradesIn, saidIn, numberHeldIn
};
