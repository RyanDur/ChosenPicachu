import {maybe} from '@ryandur/sand';
import {millisecondsInDay} from 'date-fns/constants';

type Stretch = {readonly unit: Intl.RelativeTimeFormatUnit; readonly days: number};

const day: Stretch = {unit: 'day', days: 1};

const longestFirst: readonly Stretch[] = [{unit: 'year', days: 365}, {unit: 'month', days: 30}, {unit: 'week', days: 7}, day];

const inWords = new Intl.RelativeTimeFormat('en-US', {numeric: 'auto'});

const midnightBefore = (at: number): number => {
  const then = new Date(at);
  return new Date(then.getFullYear(), then.getMonth(), then.getDate()).getTime();
};

// a day is 23 or 25 hours long when the clocks change
const daysBetween = (at: number, now: number): number =>
  Math.max(0, Math.round((midnightBefore(now) - midnightBefore(at)) / millisecondsInDay));

const said = (at: number, now: number): string => {
  const ago = daysBetween(at, now);
  const {unit, days} = maybe(longestFirst.find(stretch => ago >= stretch.days)).orElse(day);
  return inWords.format(-Math.floor(ago / days), unit);
};

export const lastPlayed = {said};
