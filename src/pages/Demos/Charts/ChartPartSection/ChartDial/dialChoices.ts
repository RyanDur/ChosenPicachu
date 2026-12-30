import {ChartKind, chartKinds} from '../../chartKinds';

const chartWords: Record<ChartKind, string> = {
  price: 'the price line',
  candles: 'candles',
  pressure: 'pressure',
  pie: 'the pie'
};

export const dialChoices = {
  builds: chartKinds.all.map(value => ({words: chartWords[value], value}))
} as const;
