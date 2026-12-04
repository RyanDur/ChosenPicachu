import {addDays, addMinutes, differenceInCalendarDays, getHours, getMinutes, startOfDay, startOfMinute} from 'date-fns';
import {millisecondsInHour, millisecondsInMinute} from 'date-fns/constants';
import {empty} from '@ryandur/sand';
import {Period, periods} from '../Market';

const bucketLabelOf = (period: Period): string => {
  const bucketMilliseconds = periods.bucketMilliseconds[period];
  return bucketMilliseconds < millisecondsInHour
    ? `${bucketMilliseconds / millisecondsInMinute}m each`
    : `${bucketMilliseconds / millisecondsInHour}h each`;
};

const bucketLabel: Record<Period, string> = {
  [Period.hour]: bucketLabelOf(Period.hour),
  [Period.day]: bucketLabelOf(Period.day),
  [Period.week]: bucketLabelOf(Period.week)
};

type Ticks = (times: readonly number[]) => readonly number[];

const onTheClock = (
  begun: (at: number) => Date,
  next: (tick: Date) => Date,
  keeps: (tick: Date) => boolean
): Ticks => times => {
  if (empty(times)) return [];
  const first = times[0];
  const last = times[times.length - 1];
  const start = begun(first).getTime() < first ? next(begun(first)) : begun(first);
  const from = (tick: Date, kept: readonly number[]): readonly number[] =>
    tick.getTime() > last ? kept : from(next(tick), keeps(tick) ? [...kept, tick.getTime()] : kept);
  return from(start, []);
};

const minuteByMinute = (keeps: (minute: Date) => boolean): Ticks =>
  onTheClock(startOfMinute, minute => addMinutes(minute, 1), keeps);

const ticks: Record<Period, Ticks> = {
  [Period.hour]: minuteByMinute(minute => getMinutes(minute) % 10 === 0),
  [Period.day]: minuteByMinute(minute => getMinutes(minute) === 0 && getHours(minute) % 4 === 0),
  [Period.week]: onTheClock(startOfDay, day => startOfDay(addDays(day, 1)),
    day => differenceInCalendarDays(day, new Date(1970, 0, 1)) % 2 === 0)
};

const timePattern: Record<Period, string> = {
  [Period.hour]: 'HH:mm',
  [Period.day]: 'HH:mm',
  [Period.week]: 'MMM d'
};

export const periodDisplay = {bucketLabel, ticks, timePattern};
