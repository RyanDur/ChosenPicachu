import {Maybe, nothing, some} from '@ryandur/sand';
import {unions} from '@components/unions';
import {ChartTravelChange} from './chart-travel-change';

type Pushed = Readonly<Record<number, 'up' | 'down'>>;

export type ChartTravelState = {
  readonly armed: Maybe<number>;
  readonly aloft: Maybe<number>;
  readonly pointerYAtLastSeat: number;
  readonly pushed: Pushed;
};

const initial: ChartTravelState = {armed: nothing(), aloft: nothing(), pointerYAtLastSeat: 0, pushed: {}};

const reduce = (travel: ChartTravelState, change: ChartTravelChange): ChartTravelState =>
  unions.caseOf(change, 'type', {
    armed: ({at}): ChartTravelState => ({...travel, armed: some(at)}),
    disarmed: (): ChartTravelState => ({...travel, armed: nothing()}),
    lifted: ({at, pointer}): ChartTravelState => ({...travel, pointerYAtLastSeat: pointer, aloft: some(at)}),
    swapped: ({held, to, pointer}): ChartTravelState => ({
      ...travel,
      pointerYAtLastSeat: pointer,
      pushed: {[held]: to > held ? 'up' : 'down'},
      aloft: some(to)
    }),
    released: (): ChartTravelState => ({...travel, aloft: nothing(), armed: nothing()}),
    settled: (): ChartTravelState => ({...travel, pushed: {}})
  });

type ChartTravelModule = {
  initial: ChartTravelState;
  reduce: (travel: ChartTravelState, change: ChartTravelChange) => ChartTravelState;
};

export const chartTravel: ChartTravelModule = {initial, reduce};
