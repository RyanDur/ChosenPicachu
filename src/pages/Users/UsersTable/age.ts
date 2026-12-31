import {maybe} from '@ryandur/sand';
import {CalendarDay, dayCounts} from '@components/dates';

type Age = {
  count: number;
  unit: 'year' | 'month' | 'day';
};

type Ages = {
  on: (today: CalendarDay, birthday?: CalendarDay) => string;
};

const of = (birthday: CalendarDay, today: CalendarDay): Age => {
  const years = dayCounts.years(birthday, today);
  if (years > 0) return {count: years, unit: 'year'};
  const months = dayCounts.months(birthday, today);
  if (months > 0) return {count: months, unit: 'month'};
  return {count: dayCounts.days(birthday, today), unit: 'day'};
};

const worded = ({count, unit}: Age): string => `${count} ${unit}${count === 1 ? '' : 's'} old`;

export const age: Ages = {
  on: (today, birthday) => maybe(birthday).map(born => worded(of(born, today))).orElse('')
};
