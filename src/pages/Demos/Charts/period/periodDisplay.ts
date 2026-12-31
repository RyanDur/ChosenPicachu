import {empty} from '@ryandur/sand';
import {timeLengths, TimeZone} from '@components/dates';
import {Stretch, zonedSteps, zonedTime} from '@components/dates/zonedTime';
import {Period, periods} from '@components/market/candles';

const bucketLabelOf = (period: Period): string => {
  const bucketMilliseconds = periods.bucketMilliseconds[period];
  return bucketMilliseconds < timeLengths.millisecondsInHour
    ? `${bucketMilliseconds / timeLengths.millisecondsInMinute}m each`
    : `${bucketMilliseconds / timeLengths.millisecondsInHour}h each`;
};

const bucketLabel: Record<Period, string> = {
  [Period.hour]: bucketLabelOf(Period.hour),
  [Period.day]: bucketLabelOf(Period.day),
  [Period.week]: bucketLabelOf(Period.week)
};

type Ticks = (times: readonly number[], timeZone: TimeZone) => readonly number[];

type Steps = (shown: Stretch, timeZone: TimeZone) => readonly number[];

const ticksAt = (steps: Steps): Ticks => (times, timeZone) => empty(times)
  ? []
  : steps({from: times[0], to: times[times.length - 1]}, timeZone);

const ticks: Record<Period, Ticks> = {
  [Period.hour]: ticksAt((shown, timeZone) => zonedSteps.minutes(shown)
    .filter(minute => zonedTime.minute(minute, timeZone) % 10 === 0)),
  [Period.day]: ticksAt((shown, timeZone) => zonedSteps.hours(shown, timeZone)
    .filter(hour => zonedTime.hour(hour, timeZone) % 4 === 0)),
  [Period.week]: ticksAt(zonedSteps.everyOtherDay)
};

const timeText: Record<Period, (moment: number, timeZone: TimeZone) => string> = {
  [Period.hour]: zonedTime.hourAndMinute,
  [Period.day]: zonedTime.hourAndMinute,
  [Period.week]: zonedTime.monthAndDay
};

export const periodDisplay = {bucketLabel, ticks, timeText};
