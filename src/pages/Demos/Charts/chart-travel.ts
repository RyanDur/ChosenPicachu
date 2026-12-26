import {has, Maybe, not, nothing, some} from '@ryandur/sand';
import {reducers} from '@components/store';
import {ChartTravelChange} from './chart-travel-change';

type Pushed = Readonly<Record<number, 'up' | 'down'>>;

export type Seating = {readonly to: number; readonly count: number};

export type Placing = {readonly from: number; readonly to: number; readonly count: number};

type Move = {readonly from: number; readonly to: number};

type Lift = {readonly from: number; readonly on: string};

type Landing = Move & {readonly on: string};

export type ChartTravelState = {
  readonly armed: Maybe<number>;
  readonly aloft: Maybe<number>;
  readonly lift: Maybe<Lift>;
  readonly pointerYAtLastSeat: number;
  readonly heldHeight: number;
  readonly pushed: Pushed;
  readonly seated: Maybe<Seating>;
  readonly placed: Maybe<Placing>;
  readonly landing: Maybe<Landing>;
};

const initial: ChartTravelState = {
  armed: nothing(), aloft: nothing(), lift: nothing(), pointerYAtLastSeat: 0, heldHeight: 0, pushed: {},
  seated: nothing(), placed: nothing(), landing: nothing()
};

const atRest = (pushed: Pushed, at: number): boolean => not(has(pushed[at]));

const stillAt = (aloft: Maybe<number>, held: number): boolean => aloft.map(at => at === held).orElse(false);

const liftedFrom = ({lift}: ChartTravelState, desk: string): Maybe<number> =>
  lift.mBind(({from, on}) => on === desk ? some(from) : nothing());

const heldAt = (travel: ChartTravelState, desk: string): Maybe<number> =>
  liftedFrom(travel, desk).mBind(() => travel.aloft);

const moveOf = (travel: ChartTravelState, desk: string): Maybe<Move> =>
  liftedFrom(travel, desk).mBind(from => heldAt(travel, desk).mBind(to => from === to ? nothing() : some({from, to})));

const stillLanding = ({landing}: ChartTravelState, desk: string): Maybe<Move> =>
  landing.mBind(({on, ...move}) => on === desk ? some(move) : nothing());

const isLanding = (travel: ChartTravelState, desk: string): boolean =>
  stillLanding(travel, desk).map(() => true).orElse(false);

const inMotion = (travel: ChartTravelState, desk: string): boolean =>
  heldAt(travel, desk).map(() => true).orElse(false) || isLanding(travel, desk);

const arranged = <Item>(items: readonly Item[], travel: ChartTravelState, desk: string): readonly Item[] =>
  moveOf(travel, desk).or(() => stillLanding(travel, desk)).map(({from, to}) => {
    const others = items.filter((_, at) => at !== from);
    return [...others.slice(0, to), items[from], ...others.slice(to)];
  }).orElse(items);

const reduce = reducers.from<ChartTravelState, ChartTravelChange>({
  armed: (travel, {at}): ChartTravelState => ({...travel, armed: some(at)}),
  disarmed: (travel): ChartTravelState => ({...travel, armed: nothing()}),
  lifted: (travel, {at, pointer, height, desk}): ChartTravelState => isLanding(travel, desk) ? travel
    : {...travel, pointerYAtLastSeat: pointer, heldHeight: height, aloft: some(at), lift: some({from: at, on: desk})},
  swapped: (travel, {held, to, pointer}): ChartTravelState =>
    stillAt(travel.aloft, held) && atRest(travel.pushed, to) ? {
      ...travel,
      pointerYAtLastSeat: pointer,
      pushed: {[held]: to > held ? 'up' : 'down'},
      aloft: some(to),
      seated: some({to, count: travel.seated.map(({count}) => count).orElse(0) + 1})
    } : travel,
  released: (travel, {desk}): ChartTravelState => ({
    ...travel,
    aloft: nothing(),
    lift: nothing(),
    armed: nothing(),
    placed: moveOf(travel, desk).map(({from, to}) =>
      some({from, to, count: travel.placed.map(({count}) => count).orElse(0) + 1})).orElse(travel.placed),
    landing: moveOf(travel, desk).map(move => some({...move, on: desk})).orElse(travel.landing)
  }),
  landed: (travel): ChartTravelState => ({...travel, landing: nothing()}),
  settled: (travel, {at}): ChartTravelState => atRest(travel.pushed, at) ? travel : {...travel, pushed: {}}
});

type ChartTravelModule = {
  initial: ChartTravelState;
  reduce: (travel: ChartTravelState, change: ChartTravelChange) => ChartTravelState;
  arranged: <Item>(items: readonly Item[], travel: ChartTravelState, desk: string) => readonly Item[];
  liftedFrom: (travel: ChartTravelState, desk: string) => Maybe<number>;
  heldAt: (travel: ChartTravelState, desk: string) => Maybe<number>;
  isLanding: (travel: ChartTravelState, desk: string) => boolean;
  inMotion: (travel: ChartTravelState, desk: string) => boolean;
};

export const chartTravel: ChartTravelModule = {initial, reduce, arranged, liftedFrom, heldAt, isLanding, inMotion};
