import {TableTold} from '../table-told';

type Stood = {readonly type: 'stood'};
type Told = {readonly type: 'told'; readonly told: TableTold};

export type FrameHeardChange = Stood | Told;

export const frameHeardChange = {
  stood: (): Stood => ({type: 'stood'}),
  told: (heard: TableTold): Told => ({type: 'told', told: heard})
};
