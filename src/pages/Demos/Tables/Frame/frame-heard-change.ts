import {actions} from '@components/store';
import {TableTold} from '../toldByTheTable';
import {RowsTold} from '../rows-told';
import {TradesHeld} from '../tradesHeld';
import {PressedNumber} from '../pressedNumber';

type Stood = {readonly type: 'stood'};
type Told = {readonly type: 'told'; readonly told: TableTold};
type RowsToldChange = {readonly type: 'rowsTold'; readonly told: RowsTold};
type TradesHeldChange = {readonly type: 'tradesHeld'; readonly told: TradesHeld};
type NumberSaid = {readonly type: 'numberSaid'; readonly said?: string};
type NumberHeld = {readonly type: 'numberHeld'; readonly held?: PressedNumber};
type Loaded = {readonly type: 'loaded'; readonly framed: Window};

export type FrameHeardChange =
  Stood | Told | RowsToldChange | TradesHeldChange | NumberSaid | NumberHeld | Loaded;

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
