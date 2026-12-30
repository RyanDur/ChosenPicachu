import {actions} from '@components/store';
import {TableFacts, RowsFacts} from '../tableFacts';
import {TradesFacts} from '../tradesFacts';
import {PressedNumber} from '../pressedNumber';

type Stood = {readonly type: 'stood'};
type TableTold = {readonly type: 'told'; readonly facts: TableFacts};
type RowsTold = {readonly type: 'rowsTold'; readonly facts: RowsFacts};
type TradesHeldChange = {readonly type: 'tradesHeld'; readonly trades: TradesFacts};
type NumberSaidChange = {readonly type: 'numberSaid'; readonly said?: string};
type NumberHeld = {readonly type: 'numberHeld'; readonly held?: PressedNumber};
type Loaded = {readonly type: 'loaded'; readonly framed: Window};

export type FrameStateChange =
  Stood | TableTold | RowsTold | TradesHeldChange | NumberSaidChange | NumberHeld | Loaded;

const change = actions.creatorsOf<FrameStateChange>();

export const frameStateChange = {
  stood: change('stood'),
  told: change('told'),
  rowsTold: change('rowsTold'),
  tradesHeld: change('tradesHeld'),
  numberSaid: change('numberSaid'),
  numberHeld: change('numberHeld'),
  loaded: change('loaded')
};
