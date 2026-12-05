import {Maybe, maybe} from '@ryandur/sand';
import {Candle} from '@pages/Demos/Market';

type Bounds = {high: number; low: number; times: readonly [number, ...number[]]};

export type AxisExtent = {readonly whenKnown: <Drawn>(draw: (bounds: Bounds) => Drawn) => Drawn | null};

const extentOf = (bounds: Maybe<Bounds>): AxisExtent => ({whenKnown: draw => bounds.map(draw).orNull()});

const of = (times: readonly number[], high: number, low: number): AxisExtent => {
  const [first, ...rest] = times;
  return extentOf(maybe(first).map(at => ({high, low, times: [at, ...rest]})));
};

const ofCandles = (candles: readonly Candle[]): AxisExtent => of(
  candles.map(candle => candle.openedAt),
  Math.max(...candles.map(candle => candle.high)),
  Math.min(...candles.map(candle => candle.low))
);

export const axisRange = {of, ofCandles};
