import {has, Maybe, not, nothing, some} from '@ryandur/sand';
import {reducers} from '@components/store';
import {ChartTravelChange} from './chartTravelChange';

type PushDirections = Readonly<Record<number, 'up' | 'down'>>;

export type Seating = {readonly to: number; readonly count: number};

export type Placing = {readonly from: number; readonly to: number; readonly count: number};

type Move = {readonly from: number; readonly to: number};

type Lift = {readonly from: number; readonly onCharts: string};

type Landing = Move & {readonly onCharts: string};

export type ChartTravelState = {
  readonly armed: Maybe<number>;
  readonly aloft: Maybe<number>;
  readonly lift: Maybe<Lift>;
  readonly pointerYAtLastSeat: number;
  readonly heldHeight: number;
  readonly pushed: PushDirections;
  readonly seated: Maybe<Seating>;
  readonly placed: Maybe<Placing>;
  readonly landing: Maybe<Landing>;
};

const initial: ChartTravelState = {
  armed: nothing(), aloft: nothing(), lift: nothing(), pointerYAtLastSeat: 0, heldHeight: 0, pushed: {},
  seated: nothing(), placed: nothing(), landing: nothing()
};

const atRest = (pushed: PushDirections, at: number): boolean => not(has(pushed[at]));

const stillAt = (aloft: Maybe<number>, held: number): boolean => aloft.map(at => at === held).orElse(false);

const liftedFrom = ({lift}: ChartTravelState, charts: string): Maybe<number> =>
  lift.mBind(({from, onCharts}) => onCharts === charts ? some(from) : nothing());

const heldAt = (travel: ChartTravelState, charts: string): Maybe<number> =>
  liftedFrom(travel, charts).mBind(() => travel.aloft);

const moveOf = (travel: ChartTravelState, charts: string): Maybe<Move> =>
  liftedFrom(travel, charts).mBind(from =>
    heldAt(travel, charts).mBind(to => from === to ? nothing() : some({from, to})));

const stillLanding = ({landing}: ChartTravelState, charts: string): Maybe<Move> =>
  landing.mBind(({onCharts, ...move}) => onCharts === charts ? some(move) : nothing());

const isLanding = (travel: ChartTravelState, charts: string): boolean =>
  stillLanding(travel, charts).map(() => true).orElse(false);

const inMotion = (travel: ChartTravelState, charts: string): boolean =>
  heldAt(travel, charts).map(() => true).orElse(false) || isLanding(travel, charts);

const arranged = <Item>(items: readonly Item[], travel: ChartTravelState, charts: string): readonly Item[] =>
  moveOf(travel, charts).or(() => stillLanding(travel, charts)).map(({from, to}) => {
    const others = items.filter((_, at) => at !== from);
    return [...others.slice(0, to), items[from], ...others.slice(to)];
  }).orElse(items);

const strayed = (pageY: number, startY: number, strayDistance: number, upward: boolean): boolean =>
  upward
    ? pageY < startY - strayDistance
    : pageY > startY + strayDistance;

const strayedTo = (pageY: number, startY: number, strayDistance: number, at: number): number =>
  strayed(pageY, startY, strayDistance, false) ? at + 1
    : strayed(pageY, startY, strayDistance, true) ? at - 1
      : at;

const reduce = reducers.from<ChartTravelState, ChartTravelChange>({
  armed: (travel, {at}): ChartTravelState => ({...travel, armed: some(at)}),
  disarmed: (travel): ChartTravelState => ({...travel, armed: nothing()}),
  lifted: (travel, {at, pointer, height, charts}): ChartTravelState => isLanding(travel, charts) ? travel
    : {
      ...travel, pointerYAtLastSeat: pointer, heldHeight: height, aloft: some(at),
      lift: some({from: at, onCharts: charts})
    },
  swapped: (travel, {held, to, pointer}): ChartTravelState =>
    stillAt(travel.aloft, held) && atRest(travel.pushed, to) ? {
      ...travel,
      pointerYAtLastSeat: pointer,
      pushed: {[held]: to > held ? 'up' : 'down'},
      aloft: some(to),
      seated: some({to, count: travel.seated.map(({count}) => count).orElse(0) + 1})
    } : travel,
  released: (travel, {charts}): ChartTravelState => ({
    ...travel,
    aloft: nothing(),
    lift: nothing(),
    armed: nothing(),
    placed: moveOf(travel, charts).map(({from, to}) =>
      some({from, to, count: travel.placed.map(({count}) => count).orElse(0) + 1})).orElse(travel.placed),
    landing: moveOf(travel, charts).map(move => some({...move, onCharts: charts})).orElse(travel.landing)
  }),
  landed: (travel): ChartTravelState => ({...travel, landing: nothing()}),
  settled: (travel, {at}): ChartTravelState => atRest(travel.pushed, at) ? travel : {...travel, pushed: {}}
});

type ChartTravelModule = {
  initial: ChartTravelState;
  reduce: (travel: ChartTravelState, change: ChartTravelChange) => ChartTravelState;
  arranged: <Item>(items: readonly Item[], travel: ChartTravelState, charts: string) => readonly Item[];
  liftedFrom: (travel: ChartTravelState, charts: string) => Maybe<number>;
  heldAt: (travel: ChartTravelState, charts: string) => Maybe<number>;
  isLanding: (travel: ChartTravelState, charts: string) => boolean;
  inMotion: (travel: ChartTravelState, charts: string) => boolean;
  strayedTo: (pageY: number, startY: number, strayDistance: number, at: number) => number;
};

export const chartTravel: ChartTravelModule = {
  initial, reduce, arranged, liftedFrom, heldAt, isLanding, inMotion, strayedTo
};
