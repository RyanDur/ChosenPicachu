import {actions} from '@components/store';
type Armed = {readonly type: 'armed'; readonly at: number};
type Disarmed = {readonly type: 'disarmed'};
type Lifted = {readonly type: 'lifted'; readonly at: number; readonly pointer: number; readonly height: number};
type Swapped = {readonly type: 'swapped'; readonly held: number; readonly to: number; readonly pointer: number};
type Released = {readonly type: 'released'};
type Settled = {readonly type: 'settled'; readonly at: number};

export type ChartTravelChange = Armed | Disarmed | Lifted | Swapped | Released | Settled;

const change = actions.creatorsOf<ChartTravelChange>();

export const chartTravelChange = {
  armed: change('armed'),
  disarmed: change('disarmed'),
  lifted: change('lifted'),
  swapped: change('swapped'),
  released: change('released'),
  settled: change('settled')
};
