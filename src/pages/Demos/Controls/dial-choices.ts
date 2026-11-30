import {BuiltChart, inOrder} from '../ReaderSettings';

const chartWords: Record<BuiltChart, string> = {
  price: 'the price line',
  candles: 'candles',
  pressure: 'pressure',
  pie: 'the pie'
};

export const dialChoices = {
  pace: [
    {words: 'Eager', value: 'eager'},
    {words: 'Lazy', value: 'lazy'}
  ],
  origin: [
    {words: 'Keep', value: 'keep'},
    {words: 'Hide', value: 'hide'}
  ],
  motion: [
    {words: 'Animate', value: 'animated'},
    {words: 'Static', value: 'static'}
  ],
  builds: inOrder.chartsBuilt.map(value => ({words: chartWords[value], value}))
} as const;
