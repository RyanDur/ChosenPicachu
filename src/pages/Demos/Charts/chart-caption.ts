import {unions} from '@components/unions';
import {Period, PeriodHistory} from '../Market';
import {periodDisplay} from './period-display';

const of = (history: PeriodHistory, candles: number, period: Period): string => {
  if (candles > 0) return `${candles} ${candles === 1 ? 'candle' : 'candles'} · ${periodDisplay.bucketLabel[period]}`;
  return unions.caseOf(history, 'state', {
    unasked: (): string => 'loading history',
    loading: (): string => 'loading history',
    unavailable: (): string => 'history unavailable',
    arrived: (): string => 'waiting for the first trade'
  });
};

export const chartCaption = {of};
