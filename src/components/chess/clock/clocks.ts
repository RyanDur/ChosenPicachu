import {maybe} from '@ryandur/sand';
import {unions} from '@components/unions';
import {counted} from './counted';

export type ClockUnit = 'seconds' | 'minutes' | 'hours';

export type WholeGame = {
  readonly type: 'wholeGame';
  readonly amount: number;
  readonly unit: ClockUnit;
  readonly secondsAdded: number;
};

type EachMove = {readonly type: 'eachMove'; readonly days: number};

export type Clock = WholeGame | EachMove;

const secondsIn: Readonly<Record<ClockUnit, number>> = {seconds: 1, minutes: 60, hours: 3600};

const startingSeconds = ({amount, unit}: WholeGame): number => amount * secondsIn[unit];

const saidOf = (clock: Clock): string => unions.caseOf(clock, {
  wholeGame: ({amount, unit, secondsAdded}): string =>
    `${counted.of(amount, unit)} each${secondsAdded > 0 ? `, plus ${counted.of(secondsAdded, 'seconds')} a move` : ''}`,
  eachMove: ({days}): string => `${counted.of(days, 'days')} a move`
});

const said = (clock?: Clock): string => maybe(clock).map(saidOf).orElse('no clock');

const largestUnitOf = (seconds: number): ClockUnit => {
  if (seconds === 0) return 'seconds';
  if (seconds % secondsIn.hours === 0) return 'hours';
  return seconds % secondsIn.minutes === 0 ? 'minutes' : 'seconds';
};

const ofSeconds = (seconds: number, secondsAdded: number): Clock => {
  const unit = largestUnitOf(seconds);
  return {type: 'wholeGame', amount: seconds / secondsIn[unit], unit, secondsAdded};
};

export const clocks = {said, startingSeconds, ofSeconds};
