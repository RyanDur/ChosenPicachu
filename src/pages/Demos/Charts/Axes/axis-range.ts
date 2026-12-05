import {Maybe, maybe} from '@ryandur/sand';

type Bounds = {high: number; low: number; times: readonly [number, ...number[]]};

export type AxisExtent = {readonly whenKnown: <Drawn>(draw: (bounds: Bounds) => Drawn) => Drawn | null};

const extentOf = (bounds: Maybe<Bounds>): AxisExtent => ({whenKnown: draw => bounds.map(draw).orNull()});

const of = (times: readonly number[], high: number, low: number): AxisExtent => {
  const [first, ...rest] = times;
  return extentOf(maybe(first).map(at => ({high, low, times: [at, ...rest]})));
};

export const axisRange = {of};
