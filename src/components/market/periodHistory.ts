import {Candle} from './candles';

export type PeriodHistory =
  | {type: 'unasked'}
  | {type: 'loading'}
  | {type: 'unavailable'}
  | {type: 'arrived'; candles: readonly Candle[]};

const candlesOf = (history: PeriodHistory): readonly Candle[] =>
  history.type === 'arrived' ? history.candles : [];

const stillComing = (history: PeriodHistory): boolean =>
  history.type === 'unasked' || history.type === 'loading';

type PeriodHistories = {
  unasked: PeriodHistory;
  loading: PeriodHistory;
  unavailable: PeriodHistory;
  arrived: (candles: readonly Candle[]) => PeriodHistory;
  candlesOf: (history: PeriodHistory) => readonly Candle[];
  stillComing: (history: PeriodHistory) => boolean;
};

export const periodHistory: PeriodHistories = {
  unasked: {type: 'unasked'},
  loading: {type: 'loading'},
  unavailable: {type: 'unavailable'},
  arrived: candles => ({type: 'arrived', candles}),
  candlesOf,
  stillComing
};
