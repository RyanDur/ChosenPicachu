import {TableTold} from '../table-told';
import {RowsTold} from '../rows-told';

type Stood = {readonly type: 'stood'};
type Told = {readonly type: 'told'; readonly told: TableTold};
type RowsToldChange = {readonly type: 'rowsTold'; readonly told: RowsTold};
type Loaded = {readonly type: 'loaded'; readonly framed: Window};

export type FrameHeardChange = Stood | Told | RowsToldChange | Loaded;

export const frameHeardChange = {
  stood: (): Stood => ({type: 'stood'}),
  told: (told: TableTold): Told => ({type: 'told', told}),
  rowsTold: (told: RowsTold): RowsToldChange => ({type: 'rowsTold', told}),
  loaded: (framed: Window): Loaded => ({type: 'loaded', framed})
};
