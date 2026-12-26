import {actions} from '@components/store';
type Armed = {readonly type: 'armed'; readonly at: number};
type Disarmed = {readonly type: 'disarmed'};
type Lifted = {
  readonly type: 'lifted'; readonly at: number; readonly pointer: number; readonly height: number; readonly charts: string;
};
type Swapped = {readonly type: 'swapped'; readonly held: number; readonly to: number; readonly pointer: number};
type Released = {readonly type: 'released'; readonly charts: string};
type Landed = {readonly type: 'landed'};
type Settled = {readonly type: 'settled'; readonly at: number};

export type ChartTravelChange = Armed | Disarmed | Lifted | Swapped | Released | Landed | Settled;

const change = actions.creatorsOf<ChartTravelChange>();

export const chartTravelChange = {
  armed: change('armed'),
  disarmed: change('disarmed'),
  lifted: change('lifted'),
  swapped: change('swapped'),
  released: change('released'),
  landed: change('landed'),
  settled: change('settled')
};
