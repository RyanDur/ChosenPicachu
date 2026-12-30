import {format, getHours, getMinutes} from 'date-fns';
import {tz} from '@date-fns/tz';

type ZonedTime = {
  readonly hour: (moment: number, timeZone: string) => number;
  readonly minute: (moment: number, timeZone: string) => number;
  readonly hourAndMinute: (moment: number, timeZone: string) => string;
  readonly monthAndDay: (moment: number, timeZone: string) => string;
};

export const zonedTime: ZonedTime = {
  hour: (moment, timeZone) => getHours(moment, {in: tz(timeZone)}),
  minute: (moment, timeZone) => getMinutes(moment, {in: tz(timeZone)}),
  hourAndMinute: (moment, timeZone) => format(moment, 'HH:mm', {in: tz(timeZone)}),
  monthAndDay: (moment, timeZone) => format(moment, 'MMM d', {in: tz(timeZone)})
};
