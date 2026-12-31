import {maybe} from '@ryandur/sand';
import {CalendarDay, calendarDistance} from '@components/dates';

type Stretch = {readonly unit: Intl.RelativeTimeFormatUnit; readonly days: number};

const oneDay: Stretch = {unit: 'day', days: 1};

const longestFirst: readonly Stretch[] = [{unit: 'year', days: 365}, {unit: 'month', days: 30}, {unit: 'week', days: 7}, oneDay];

const inWords = new Intl.RelativeTimeFormat('en-US', {numeric: 'auto'});

const said = (played: CalendarDay, today: CalendarDay): string => {
  const ago = Math.max(0, calendarDistance.days(played, today));
  const {unit, days} = maybe(longestFirst.find(stretch => ago >= stretch.days)).orElse(oneDay);
  return inWords.format(-Math.floor(ago / days), unit);
};

export const lastPlayed = {said};
