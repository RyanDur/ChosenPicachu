import {Maybe, maybe} from '@ryandur/sand';
import {Candle} from '@pages/Demos/Market';

type Bounds = {high: number; low: number; times: readonly [number, ...number[]]};

export type AxisRange = {readonly labeled: <Label>(label: (bounds: Bounds) => Label) => Label | null};

const rangeOf = (bounds: Maybe<Bounds>): AxisRange => ({labeled: label => bounds.map(label).orNull()});

const of = (times: readonly number[], high: number, low: number): AxisRange => {
  const [first, ...rest] = times;
  return rangeOf(maybe(first).map(at => ({high, low, times: [at, ...rest]})));
};

const ofCandles = (candles: readonly Candle[]): AxisRange => of(
  candles.map(candle => candle.openedAt),
  Math.max(...candles.map(candle => candle.high)),
  Math.min(...candles.map(candle => candle.low))
);

export const axisRange = {of, ofCandles};
