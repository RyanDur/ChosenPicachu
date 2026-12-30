import {CalendarDay, dayCounts} from '@components/dates';

type Age = {
  count: number;
  unit: 'year' | 'month' | 'day';
};

type Ages = {
  of: (birthday: CalendarDay, today: CalendarDay) => Age;
  worded: (age: Age) => string;
};

const of = (birthday: CalendarDay, today: CalendarDay): Age => {
  const years = dayCounts.years(birthday, today);
  if (years > 0) return {count: years, unit: 'year'};
  const months = dayCounts.months(birthday, today);
  if (months > 0) return {count: months, unit: 'month'};
  return {count: dayCounts.days(birthday, today), unit: 'day'};
};

export const age: Ages = {
  of,
  worded: ({count, unit}) => `${count} ${unit}${count === 1 ? '' : 's'} old`
};
