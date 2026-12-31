import {format, getHours, getMinutes} from 'date-fns';
import {tz} from '@date-fns/tz';
import {TimeZone} from '../timeZones';

type ZonedTime = {
  readonly hour: (moment: number, timeZone: TimeZone) => number;
  readonly minute: (moment: number, timeZone: TimeZone) => number;
  readonly hourAndMinute: (moment: number, timeZone: TimeZone) => string;
  readonly monthAndDay: (moment: number, timeZone: TimeZone) => string;
};

export const zonedTime: ZonedTime = {
  hour: (moment, timeZone) => getHours(moment, {in: tz(timeZone)}),
  minute: (moment, timeZone) => getMinutes(moment, {in: tz(timeZone)}),
  hourAndMinute: (moment, timeZone) => format(moment, 'HH:mm', {in: tz(timeZone)}),
  monthAndDay: (moment, timeZone) => format(moment, 'MMM d', {in: tz(timeZone)})
};
