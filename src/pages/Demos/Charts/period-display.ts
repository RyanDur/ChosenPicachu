import {addDays, addHours, differenceInCalendarDays, getHours, startOfDay, startOfHour} from 'date-fns';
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

type Marks = (times: readonly number[]) => readonly number[];

const onTheClock = (
  begun: (at: number) => Date,
  next: (mark: Date, steps: number) => Date,
  kept: (mark: Date) => boolean
): Marks => times => {
  if (empty(times)) return [];
  const first = times[0];
  const last = times[times.length - 1];
  const start = begun(first).getTime() < first ? next(begun(first), 1) : begun(first);
  const onTheRule: number[] = [];
  for (let mark = start; mark.getTime() <= last; mark = next(mark, 1)) if (kept(mark)) onTheRule.push(mark.getTime());
  return onTheRule;
};

const marks: Record<Period, Marks> = {
  [Period.hour]: times => times.filter(at => at % (10 * millisecondsInMinute) === 0),
  [Period.day]: onTheClock(startOfHour, addHours, mark => getHours(mark) % 4 === 0),
  [Period.week]: onTheClock(startOfDay, addDays, mark => differenceInCalendarDays(mark, new Date(1970, 0, 1)) % 2 === 0)
};

const timePattern: Record<Period, string> = {
  [Period.hour]: 'HH:mm',
  [Period.day]: 'HH:mm',
  [Period.week]: 'MMM d'
};

export const periodDisplay = {bucketLabel, marks, timePattern};
