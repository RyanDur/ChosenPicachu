import {formatISO, isValid} from 'date-fns';
import {tz} from '@date-fns/tz';
import {Maybe, nothing, some} from '@ryandur/sand';

declare const calendar: unique symbol;

export type CalendarDay = string & {readonly [calendar]: true};

type CalendarDays = {
  readonly read: (text: string) => Maybe<CalendarDay>;
  readonly of: (moment: number, timeZone: string) => CalendarDay;
};

const isCalendarDay = (text: string): text is CalendarDay => {
  const midnight = new Date(`${text}T00:00:00Z`);
  return isValid(midnight) && midnight.toISOString().startsWith(`${text}T`);
};

const of = (moment: number, timeZone: string): CalendarDay => {
  const day = formatISO(moment, {representation: 'date', in: tz(timeZone)});
  if (isCalendarDay(day)) return day;
  throw new RangeError(`${moment} falls outside the years a calendar day can be written in`);
};

export const calendarDay: CalendarDays = {
  read: text => isCalendarDay(text) ? some(text) : nothing(),
  of
};
