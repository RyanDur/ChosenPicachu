import {ChartKind, inOrder} from '../ReaderSettings';

export type PeriodChartKind = Extract<ChartKind, 'price' | 'candles'>;

export type AxesChartKind = Extract<ChartKind, 'price' | 'candles' | 'pressure'>;

const names: Record<ChartKind, string> = {
  price: 'Price line',
  candles: 'Candles',
  pressure: 'Pressure',
  pie: 'Pie'
};

const all: readonly ChartKind[] = inOrder.chartKinds;

const periodic: readonly PeriodChartKind[] = ['price', 'candles'];

const hasPeriods = (kind: ChartKind): kind is PeriodChartKind => periodic.some(candidate => candidate === kind);

type Told = {
  says: string;
  minutes: number;
};

const told: Record<ChartKind, Told> = {
  price: {says: 'A line shows whether the market is climbing, stalling or rolling over, without a digit to read.', minutes: 8},
  candles: {
    says: 'Each bucket of time answers for itself: where it opened and closed, how far it reached, and how much conviction was underneath.',
    minutes: 7
  },
  pressure: {says: 'Bars show whether buyers drove the price there or the sellers stepped away.', minutes: 5},
  pie: {says: 'One circle at the session’s end shows who owned it.', minutes: 5}
};

export type Need = {
  can: string;
  soThat: string;
};

const candlesNeed: Need = {
  can: 'The trader can read the same trades as candles',
  soThat: 'each bucket of time shows its open, its close, its high and low, and its volume'
};

const pressureNeed: Need = {
  can: 'The trader can see who is driving the move',
  soThat: 'a push and a retreat stop looking alike'
};

const pieNeed: Need = {
  can: 'The trader can see who owns the session',
  soThat: 'the whole pot reads in one circle'
};

const is = (kind?: string): kind is ChartKind =>
  all.some(candidate => candidate === kind);

const match = <Drawn>(kind: ChartKind, cases: Record<ChartKind, () => Drawn>): Drawn => cases[kind]();

export const chartKinds = {all, is, hasPeriods, match, names, told, candlesNeed, pressureNeed, pieNeed};
