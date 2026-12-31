import {formatISO, isValid} from 'date-fns';
import {tz} from '@date-fns/tz';
import {Maybe, nothing, some} from '@ryandur/sand';
import {TimeZone} from './timeZones';

declare const calendar: unique symbol;

export type CalendarDay = string & {readonly [calendar]: true};

type CalendarDays = {
  readonly read: (text: string) => Maybe<CalendarDay>;
  readonly of: (moment: number, timeZone: TimeZone) => CalendarDay;
};

const writtenDay = /^\d{4}-\d{2}-\d{2}$/;

const isCalendarDay = (text: string): text is CalendarDay => {
  const midnight = new Date(`${text}T00:00:00Z`);
  return writtenDay.test(text) && isValid(midnight) && midnight.toISOString().startsWith(`${text}T`);
};

const of = (moment: number, timeZone: TimeZone): CalendarDay => {
  const day = formatISO(moment, {representation: 'date', in: tz(timeZone)});
  if (isCalendarDay(day)) return day;
  throw new RangeError(`${moment} falls outside the years a calendar day can be written in`);
};

export const calendarDay: CalendarDays = {
  read: text => isCalendarDay(text) ? some(text) : nothing(),
  of
};
