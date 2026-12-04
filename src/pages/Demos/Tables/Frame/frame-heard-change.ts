import {TableTold} from '../table-told';

type Stood = {readonly type: 'stood'};
type Told = {readonly type: 'told'; readonly told: TableTold};

export type FrameHeardChange = Stood | Told;

export const frameHeardChange = {
  stood: (): Stood => ({type: 'stood'}),
  told: (told: TableTold): Told => ({type: 'told', told})
};
