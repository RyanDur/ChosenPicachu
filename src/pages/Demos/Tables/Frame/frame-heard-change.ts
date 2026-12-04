import {TableTold} from '../table-told';

type Told = {readonly type: 'told'; readonly told: TableTold};

export type FrameHeardChange = Told;

export const frameHeardChange = {
  told: (heard: TableTold): Told => ({type: 'told', told: heard})
};
