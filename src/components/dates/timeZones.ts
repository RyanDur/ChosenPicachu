import {isValid} from 'date-fns';
import {tz} from '@date-fns/tz';

type TimeZones = {readonly usable: (name: string) => string};

export const timeZones: TimeZones = {
  // a browser that can't tell its zone answers with a name no zone has, such as Etc/Unknown
  usable: name => isValid(tz(name)(0)) ? name : 'UTC'
};
