import {has, Maybe, not, nothing, some} from '@ryandur/sand';
import {reducers} from '@components/store';
import {ChartTravelChange} from './chart-travel-change';

type Pushed = Readonly<Record<number, 'up' | 'down'>>;

export type ChartTravelState = {
  readonly armed: Maybe<number>;
  readonly aloft: Maybe<number>;
  readonly pointerYAtLastSeat: number;
  readonly heldHeight: number;
  readonly pushed: Pushed;
};

const initial: ChartTravelState = {
  armed: nothing(), aloft: nothing(), pointerYAtLastSeat: 0, heldHeight: 0, pushed: {}
};

const atRest = (pushed: Pushed, at: number): boolean => not(has(pushed[at]));

const reduce = reducers.from<ChartTravelState, ChartTravelChange>({
  armed: (travel, {at}): ChartTravelState => ({...travel, armed: some(at)}),
  disarmed: (travel): ChartTravelState => ({...travel, armed: nothing()}),
  lifted: (travel, {at, pointer, height}): ChartTravelState =>
    ({...travel, pointerYAtLastSeat: pointer, heldHeight: height, aloft: some(at)}),
  swapped: (travel, {held, to, pointer}): ChartTravelState => atRest(travel.pushed, to) ? {
    ...travel,
    pointerYAtLastSeat: pointer,
    pushed: {[held]: to > held ? 'up' : 'down'},
    aloft: some(to)
  } : travel,
  released: (travel): ChartTravelState => ({...travel, aloft: nothing(), armed: nothing()}),
  settled: (travel): ChartTravelState => ({...travel, pushed: {}})
});

type ChartTravelModule = {
  initial: ChartTravelState;
  reduce: (travel: ChartTravelState, change: ChartTravelChange) => ChartTravelState;
  atRest: (pushed: Pushed, at: number) => boolean;
};

export const chartTravel: ChartTravelModule = {initial, reduce, atRest};
