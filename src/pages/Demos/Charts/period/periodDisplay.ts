import {differenceInCalendarDays, eachDayOfInterval, eachMinuteOfInterval, getHours, getMinutes, Interval} from 'date-fns';
import {millisecondsInHour, millisecondsInMinute} from 'date-fns/constants';
import {empty} from '@ryandur/sand';
import {Period, periods} from '@components/market/candles';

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

const onTheClock = (each: (interval: Interval) => Date[], keeps: (tick: Date) => boolean): Ticks => times => {
  if (empty(times)) return [];
  const first = times[0];
  return each({start: first, end: times[times.length - 1]})
    .filter(tick => tick.getTime() >= first && keeps(tick))
    .map(tick => tick.getTime());
};

const minuteByMinute = (keeps: (minute: Date) => boolean): Ticks => onTheClock(eachMinuteOfInterval, keeps);

const ticks: Record<Period, Ticks> = {
  [Period.hour]: minuteByMinute(minute => getMinutes(minute) % 10 === 0),
  [Period.day]: minuteByMinute(minute => getMinutes(minute) === 0 && getHours(minute) % 4 === 0),
  [Period.week]: onTheClock(eachDayOfInterval, day => differenceInCalendarDays(day, new Date(1970, 0, 1)) % 2 === 0)
};

const timePattern: Record<Period, string> = {
  [Period.hour]: 'HH:mm',
  [Period.day]: 'HH:mm',
  [Period.week]: 'MMM d'
};

export const periodDisplay = {bucketLabel, ticks, timePattern};
