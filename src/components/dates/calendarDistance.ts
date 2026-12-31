import {differenceInCalendarDays, differenceInMonths, differenceInYears} from 'date-fns';
import {tz} from '@date-fns/tz';
import {CalendarDay} from './calendarDay';

type Distance = (from: CalendarDay, to: CalendarDay) => number;

type CalendarDistance = {
  readonly years: Distance;
  readonly months: Distance;
  readonly days: Distance;
};

const inUTC = {in: tz('UTC')};

const midnightInUTC = (day: CalendarDay): number => Date.parse(`${day}T00:00:00Z`);

export const calendarDistance: CalendarDistance = {
  years: (from, to) => differenceInYears(midnightInUTC(to), midnightInUTC(from), inUTC),
  months: (from, to) => differenceInMonths(midnightInUTC(to), midnightInUTC(from), inUTC),
  days: (from, to) => differenceInCalendarDays(midnightInUTC(to), midnightInUTC(from), inUTC)
};
