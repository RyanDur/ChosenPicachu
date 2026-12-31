import {attempt, not} from '@ryandur/sand';

declare const zone: unique symbol;

export type TimeZone = 'UTC' | (string & {readonly [zone]: true});

type TimeZones = {readonly usable: (name: string) => TimeZone};

const isTimeZone = (name: string): name is TimeZone =>
  not(attempt(() => new Intl.DateTimeFormat('en-US', {timeZone: name})).isNothing);

export const timeZones: TimeZones = {
  // a browser that can't tell its zone answers with a name no zone has, such as Etc/Unknown
  usable: name => isTimeZone(name) ? name : 'UTC'
};
