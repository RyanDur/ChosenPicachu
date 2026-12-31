import {CalendarDay, calendarDay, TimeZone, timeZones} from '@components/dates';
import {Clock} from './browserClock';

export type PageTime = Clock & {
  readonly timeZone: TimeZone;
  readonly today: () => CalendarDay;
  readonly dayOf: (moment: number) => CalendarDay;
};

type TimeSource = {readonly clock: Clock; readonly timeZone: string};

const from = ({clock, timeZone: named}: TimeSource): PageTime => {
  const timeZone = timeZones.usable(named);
  const dayOf = (moment: number): CalendarDay => calendarDay.of(moment, timeZone);
  return {...clock, timeZone, today: () => dayOf(clock.now()), dayOf};
};

export const pageTime = {from};
