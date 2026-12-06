import {ChartKind, inOrder} from '../ReaderSettings';

const chartWords: Record<ChartKind, string> = {
  price: 'the price line',
  candles: 'candles',
  pressure: 'pressure',
  pie: 'the pie'
};

export const dialChoices = {
  origin: [
    {words: 'Keep', value: 'keep'},
    {words: 'Hide', value: 'hide'}
  ],
  motion: [
    {words: 'Animate', value: 'animated'},
    {words: 'Static', value: 'static'}
  ],
  builds: inOrder.chartKinds.map(value => ({words: chartWords[value], value}))
} as const;
