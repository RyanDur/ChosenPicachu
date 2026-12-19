import {TableTold} from '../table-told';
import {RowsTold} from '../rows-told';
import {TradesHeld} from '../tradesHeld';

type Stood = {readonly type: 'stood'};
type Told = {readonly type: 'told'; readonly told: TableTold};
type RowsToldChange = {readonly type: 'rowsTold'; readonly told: RowsTold};
type TradesHeldChange = {readonly type: 'tradesHeld'; readonly told: TradesHeld};
type NumberSaid = {readonly type: 'numberSaid'; readonly said?: string};
type Loaded = {readonly type: 'loaded'; readonly framed: Window};

export type FrameHeardChange = Stood | Told | RowsToldChange | TradesHeldChange | NumberSaid | Loaded;

export const frameHeardChange = {
  stood: (): Stood => ({type: 'stood'}),
  told: (told: TableTold): Told => ({type: 'told', told}),
  rowsTold: (told: RowsTold): RowsToldChange => ({type: 'rowsTold', told}),
  tradesHeld: (told: TradesHeld): TradesHeldChange => ({type: 'tradesHeld', told}),
  numberSaid: (said?: string): NumberSaid => ({type: 'numberSaid', said}),
  loaded: (framed: Window): Loaded => ({type: 'loaded', framed})
};
