import {CalendarDay, calendarDay, timeZones} from '@components/dates';

export type PageTime = {
  readonly timeZone: string;
  readonly today: () => CalendarDay;
  readonly dayOf: (moment: number) => CalendarDay;
};

type TimeSource = {readonly now: () => number; readonly timeZone: string};

const from = ({now, timeZone: named}: TimeSource): PageTime => {
  const timeZone = timeZones.usable(named);
  const dayOf = (moment: number): CalendarDay => calendarDay.of(moment, timeZone);
  return {timeZone, today: () => dayOf(now()), dayOf};
};

export const pageTime = {from};
