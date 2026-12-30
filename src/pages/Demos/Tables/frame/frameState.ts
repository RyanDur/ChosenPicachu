import {maybe, Maybe} from '@ryandur/sand';
import {reducers} from '@components/store';
import {unions} from '@components/unions';
import {TableFacts, RowsFacts} from '../tableFacts';
import {TradesFacts, tradesFacts} from '../tradesFacts';
import {PressedNumber} from '../pressedNumber';
import {FrameStateChange} from './frameStateChange';

type FramedTableState =
  | {readonly type: 'standingIn'}
  | {readonly type: 'stood'}
  | {readonly type: 'told'; readonly facts: TableFacts};

type FrameLoad = {readonly framed: Window};

export type FrameState = {
  readonly table: FramedTableState;
  readonly rows?: RowsFacts;
  readonly trades?: TradesFacts;
  readonly said?: string;
  readonly held?: PressedNumber;
  readonly load?: FrameLoad;
};

const initial: FrameState = {table: {type: 'standingIn'}};

const reduce = reducers.from<FrameState, FrameStateChange>({
  stood: (state): FrameState => unions.caseOf(state.table, {
    standingIn: (): FrameState => ({...state, table: {type: 'stood'}}),
    stood: (): FrameState => state,
    told: (): FrameState => state
  }),
  told: (state, {facts}): FrameState => ({...state, table: {type: 'told', facts}}),
  rowsTold: (state, {facts}): FrameState => ({...state, rows: facts}),
  tradesHeld: (state, {trades}): FrameState => ({...state, trades}),
  numberSaid: (state, {said}): FrameState => ({...state, said}),
  numberHeld: (state, {held}): FrameState => ({...state, held}),
  loaded: (state, {framed}): FrameState => ({table: state.table, load: {framed}})
});

const hasStood = ({table}: FrameState): boolean => unions.caseOf(table, {
  standingIn: (): boolean => false,
  stood: (): boolean => true,
  told: (): boolean => true
});

const tableFactsIn = ({table}: FrameState): Maybe<TableFacts> =>
  unions.someCaseOf(table, {told: ({facts}): TableFacts => facts});

const rowsFactsIn = ({rows}: FrameState): Maybe<RowsFacts> => maybe(rows);

const tradesIn = ({trades}: FrameState): TradesFacts => maybe(trades).orElse(tradesFacts.noneYet);

const saidIn = ({said}: FrameState): Maybe<string> => maybe(said);

const numberHeldIn = ({held}: FrameState): Maybe<PressedNumber> => maybe(held);

type FrameStateModule = {
  initial: FrameState;
  reduce: (state: FrameState, change: FrameStateChange) => FrameState;
  hasStood: (state: FrameState) => boolean;
  tableFactsIn: (state: FrameState) => Maybe<TableFacts>;
  rowsFactsIn: (state: FrameState) => Maybe<RowsFacts>;
  tradesIn: (state: FrameState) => TradesFacts;
  saidIn: (state: FrameState) => Maybe<string>;
  numberHeldIn: (state: FrameState) => Maybe<PressedNumber>;
};

export const frameState: FrameStateModule = {
  initial, reduce, hasStood, tableFactsIn, rowsFactsIn, tradesIn, saidIn, numberHeldIn
};
