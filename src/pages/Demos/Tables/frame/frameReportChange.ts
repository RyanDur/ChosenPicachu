import {actions} from '@components/store';
import {TableFacts, RowsFacts} from '../tableFacts';
import {TradesReport} from '../tradesReport';
import {PressedNumber} from '../pressedNumber';

type Stood = {readonly type: 'stood'};
type TableTold = {readonly type: 'told'; readonly facts: TableFacts};
type RowsTold = {readonly type: 'rowsTold'; readonly facts: RowsFacts};
type TradesHeldChange = {readonly type: 'tradesHeld'; readonly trades: TradesReport};
type NumberSaid = {readonly type: 'numberSaid'; readonly said?: string};
type NumberHeld = {readonly type: 'numberHeld'; readonly held?: PressedNumber};
type Loaded = {readonly type: 'loaded'; readonly framed: Window};

export type FrameReportChange =
  Stood | TableTold | RowsTold | TradesHeldChange | NumberSaid | NumberHeld | Loaded;

const change = actions.creatorsOf<FrameReportChange>();

export const frameReportChange = {
  stood: change('stood'),
  told: change('told'),
  rowsTold: change('rowsTold'),
  tradesHeld: change('tradesHeld'),
  numberSaid: change('numberSaid'),
  numberHeld: change('numberHeld'),
  loaded: change('loaded')
};
