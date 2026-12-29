import {maybe} from '@ryandur/sand';
import {ClockUnit} from '@components/chess/clock';

const seconds: readonly number[] = [15, 30, 45, 60, 90];

const days: readonly number[] = [1, 2, 3, 5, 7, 10, 14];

const most: Readonly<Record<ClockUnit, number>> = {seconds: 90, minutes: 180, hours: 3};

const mostSecondsAdded = 60;

const between = (least: number, greatest: number, asked: number): number =>
  Math.min(greatest, Math.max(least, Math.floor(asked)));

const nextOn = (offered: readonly number[], asked: number): number =>
  maybe(offered.find(one => one >= asked)).orElse(offered[offered.length - 1]);

export const clockLimits = {
  seconds,
  days,
  most,
  mostSecondsAdded,
  amountTaken: (unit: ClockUnit, asked: number): number =>
    unit === 'seconds' ? nextOn(seconds, asked) : between(1, most[unit], asked),
  secondsAddedTaken: (asked: number): number => between(0, mostSecondsAdded, asked),
  daysTaken: (asked: number): number => nextOn(days, asked)
};
