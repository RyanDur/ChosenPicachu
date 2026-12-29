import {ChartKind, inOrder} from '../../readerSettings';

const chartWords: Record<ChartKind, string> = {
  price: 'the price line',
  candles: 'candles',
  pressure: 'pressure',
  pie: 'the pie'
};

export const dialChoices = {
  builds: inOrder.chartKinds.map(value => ({words: chartWords[value], value}))
} as const;
