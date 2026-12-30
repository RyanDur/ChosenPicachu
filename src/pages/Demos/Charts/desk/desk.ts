import {has, is, Maybe, maybe, nothing, some, not} from '@ryandur/sand';
import {ChartKind, chartKinds} from '../chartKinds';
import {Period} from '@components/market/candles';
import {unions} from '@components/unions';

export type Seat = {readonly kind: ChartKind; readonly period: Period};

type Omission =
  | {readonly type: 'unknown'; readonly entry: string}
  | {readonly type: 'repeat'; readonly kind: ChartKind}
  | {readonly type: 'unknownPeriod'; readonly kind: ChartKind; readonly period: string}
  | {readonly type: 'noPeriods'; readonly kind: ChartKind};

export type DeskOmission = Omission | {readonly type: 'noneSeated'};

const periodNamed = (name?: string): Maybe<Period> => maybe(Object.values(Period).find(offered => offered === name));

type Seating = {readonly seat: Seat; readonly told: Maybe<Omission>};

const hourlySeating = (kind: ChartKind, told: Maybe<Omission>): Seating => ({seat: {kind, period: Period.hour}, told});

const seatedBy = (kind: ChartKind, name: string): Seating => {
  if (not(name)) return hourlySeating(kind, nothing());
  if (not(chartKinds.hasPeriods(kind))) return hourlySeating(kind, some<Omission>({type: 'noPeriods', kind}));
  return periodNamed(name).either(
    (period): Seating => ({seat: {kind, period}, told: nothing()}),
    () => hourlySeating(kind, some<Omission>({type: 'unknownPeriod', kind, period: name}))
  );
};

const seatingOf = (entry: string): Maybe<Seating> => {
  const [named, ...periodPieces] = entry.split(':');
  const kind = named.trim();
  return chartKinds.is(kind) ? some(seatedBy(kind, periodPieces.join(':').trim())) : nothing();
};

const entryOf = ({kind, period}: Seat): string => period === Period.hour ? kind : `${kind}:${period}`;

const written = (seats: readonly Seat[]): string => seats.map(entryOf).join(',');

type Reading = {readonly seats: readonly Seat[]; readonly omitted: readonly Omission[]};

const sameOmission = (one: Omission, other: Omission): boolean => unions.caseOf(one, {
  unknown: ({entry}): boolean => other.type === 'unknown' && other.entry === entry,
  unknownPeriod: ({kind, period}): boolean =>
    other.type === 'unknownPeriod' && other.kind === kind && other.period === period,
  repeat: ({kind}): boolean => other.type === 'repeat' && other.kind === kind,
  noPeriods: ({kind}): boolean => other.type === 'noPeriods' && other.kind === kind
});

const toldOnce = (omitted: readonly Omission[], omission: Omission): readonly Omission[] =>
  omitted.some(other => sameOmission(other, omission)) ? omitted : [...omitted, omission];

const reading = (charts: string): Reading =>
  charts.split(',').map(entry => entry.trim()).filter(entry => is(entry))
    .reduce<Reading>(({seats, omitted}, entry) => seatingOf(entry).either(
      ({seat, told}) => seats.some(({kind}) => kind === seat.kind)
        ? {seats, omitted: toldOnce(omitted, {type: 'repeat', kind: seat.kind})}
        : {seats: [...seats, seat], omitted: told.either(omission => toldOnce(omitted, omission), () => omitted)},
      () => ({seats, omitted: toldOnce(omitted, {type: 'unknown', entry})})
    ), {seats: [], omitted: []});

const dealt = (charts: string): readonly Seat[] => {
  const {seats} = reading(charts);
  return has(seats) ? seats : [{kind: 'price', period: Period.hour}];
};

const omissions = (charts: string): readonly DeskOmission[] => {
  const {seats, omitted} = reading(charts);
  return has(omitted) && not(has(seats)) ? [...omitted, {type: 'noneSeated'}] : omitted;
};

const added = (kind: ChartKind, seats: readonly Seat[]): string =>
  written([{kind, period: Period.hour}, ...seats]);

const without = (at: number, seats: readonly Seat[]): string =>
  written(seats.filter((_, other) => other !== at));

const seated = (from: number, to: number, seats: readonly Seat[]): string => {
  const others = [...seats.slice(0, from), ...seats.slice(from + 1)];
  return written([...others.slice(0, to), ...seats.slice(from, from + 1), ...others.slice(to)]);
};

const periodChosen = (kind: ChartKind, period: Period, seats: readonly Seat[]): string =>
  written(seats.some(seat => seat.kind === kind)
    ? seats.map(seat => seat.kind === kind ? {...seat, period} : seat)
    : [{kind, period}, ...seats]);

const absent = (seats: readonly Seat[]): readonly ChartKind[] =>
  chartKinds.all.filter(kind => not(seats.some(seat => seat.kind === kind)));

const atAfterRemoval = (at: number, standing: number): Maybe<number> =>
  maybe([at + 1, at - 1].find(next => next >= 0 && next < standing));

const unwritten = 'price';

export const desk = {unwritten, dealt, added, without, seated, periodChosen, absent, atAfterRemoval, omissions};
