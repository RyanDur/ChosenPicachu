import {eachDayOfInterval} from 'date-fns';
import {tz} from '@date-fns/tz';
import {calendarDay} from '../calendarDay';
import {calendarDistance} from '../calendarDistance';
import {timeLengths} from '../timeLengths';
import {TimeZone} from '../timeZones';
import {zonedTime} from './zonedTime';

export type Stretch = {readonly from: number; readonly to: number};

type ZonedSteps = {
  readonly minutes: (stretch: Stretch) => readonly number[];
  readonly hours: (stretch: Stretch, timeZone: TimeZone) => readonly number[];
  readonly everyOtherDay: (stretch: Stretch, timeZone: TimeZone) => readonly number[];
};

const wholeSteps = (length: number, {from, to}: Stretch): readonly number[] => {
  const first = Math.ceil(from / length);
  return Array.from({length: Math.max(0, Math.floor(to / length) - first + 1)}, (_, step) => (first + step) * length);
};

const countedFrom = calendarDay.of(0, 'UTC');

const fallsOnEvenCount = (start: number, timeZone: TimeZone): boolean =>
  calendarDistance.days(countedFrom, calendarDay.of(start, timeZone)) % 2 === 0;

// every zone stands a whole number of quarter hours from UTC, so an hour starts on one of them everywhere
export const zonedSteps: ZonedSteps = {
  minutes: stretch => wholeSteps(timeLengths.millisecondsInMinute, stretch),
  hours: (stretch, timeZone) => wholeSteps(15 * timeLengths.millisecondsInMinute, stretch)
    .filter(quarter => zonedTime.minute(quarter, timeZone) === 0),
  everyOtherDay: ({from, to}, timeZone) => eachDayOfInterval({start: from, end: to}, {in: tz(timeZone)})
    .map(start => start.getTime())
    .filter(start => start >= from && fallsOnEvenCount(start, timeZone))
};
