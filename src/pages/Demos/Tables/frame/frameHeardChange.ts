import {actions} from '@components/store';
import {TableFacts, RowsFacts} from '../tableFacts';
import {TradesHeld} from '../tradesHeld';
import {PressedNumber} from '../pressedNumber';

type Stood = {readonly type: 'stood'};
type TableTold = {readonly type: 'told'; readonly facts: TableFacts};
type RowsTold = {readonly type: 'rowsTold'; readonly facts: RowsFacts};
type TradesHeldChange = {readonly type: 'tradesHeld'; readonly trades: TradesHeld};
type NumberSaid = {readonly type: 'numberSaid'; readonly said?: string};
type NumberHeld = {readonly type: 'numberHeld'; readonly held?: PressedNumber};
type Loaded = {readonly type: 'loaded'; readonly framed: Window};

export type FrameHeardChange =
  Stood | TableTold | RowsTold | TradesHeldChange | NumberSaid | NumberHeld | Loaded;

const change = actions.creatorsOf<FrameHeardChange>();

export const frameHeardChange = {
  stood: change('stood'),
  told: change('told'),
  rowsTold: change('rowsTold'),
  tradesHeld: change('tradesHeld'),
  numberSaid: change('numberSaid'),
  numberHeld: change('numberHeld'),
  loaded: change('loaded')
};
