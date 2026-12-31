import {TimeZone, timeZones} from '../timeZones';

export const zoneNamed = (name: string): TimeZone => {
  const zone = timeZones.usable(name);
  if (zone === name) return zone;
  throw new Error(`${name} is no time zone`);
};
