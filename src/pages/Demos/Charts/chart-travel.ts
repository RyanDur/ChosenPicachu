import {has, Maybe, not, nothing, some} from '@ryandur/sand';
import {reducers} from '@components/store';
import {ChartTravelChange} from './chart-travel-change';

type Pushed = Readonly<Record<number, 'up' | 'down'>>;

export type Seating = {readonly held: number; readonly to: number; readonly count: number};

export type ChartTravelState = {
  readonly armed: Maybe<number>;
  readonly aloft: Maybe<number>;
  readonly pointerYAtLastSeat: number;
  readonly heldHeight: number;
  readonly pushed: Pushed;
  readonly seated: Maybe<Seating>;
};

const initial: ChartTravelState = {
  armed: nothing(), aloft: nothing(), pointerYAtLastSeat: 0, heldHeight: 0, pushed: {}, seated: nothing()
};

const atRest = (pushed: Pushed, at: number): boolean => not(has(pushed[at]));

const stillAt = (aloft: Maybe<number>, held: number): boolean => aloft.map(at => at === held).orElse(false);

const reduce = reducers.from<ChartTravelState, ChartTravelChange>({
  armed: (travel, {at}): ChartTravelState => ({...travel, armed: some(at)}),
  disarmed: (travel): ChartTravelState => ({...travel, armed: nothing()}),
  lifted: (travel, {at, pointer, height}): ChartTravelState =>
    ({...travel, pointerYAtLastSeat: pointer, heldHeight: height, aloft: some(at)}),
  swapped: (travel, {held, to, pointer}): ChartTravelState =>
    stillAt(travel.aloft, held) && atRest(travel.pushed, to) ? {
      ...travel,
      pointerYAtLastSeat: pointer,
      pushed: {[held]: to > held ? 'up' : 'down'},
      aloft: some(to),
      seated: some({held, to, count: travel.seated.map(({count}) => count).orElse(0) + 1})
    } : travel,
  released: (travel): ChartTravelState => ({...travel, aloft: nothing(), armed: nothing()}),
  settled: (travel, {at}): ChartTravelState => atRest(travel.pushed, at) ? travel : {...travel, pushed: {}}
});

type ChartTravelModule = {
  initial: ChartTravelState;
  reduce: (travel: ChartTravelState, change: ChartTravelChange) => ChartTravelState;
};

export const chartTravel: ChartTravelModule = {initial, reduce};
