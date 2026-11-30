import {
  millisecondsInDay,
  millisecondsInHour,
  millisecondsInSecond,
  millisecondsInWeek,
  secondsInHour,
  secondsInMinute
} from 'date-fns/constants';
import {maybe} from '@ryandur/sand';
import {Period} from './Period';

type Lengths = {
  readonly bucketSeconds: number;
  readonly lengthMilliseconds: number;
};

const lengthsByPeriod: Record<Period, Lengths> = {
  [Period.hour]: {bucketSeconds: secondsInMinute, lengthMilliseconds: millisecondsInHour},
  [Period.day]: {bucketSeconds: secondsInHour, lengthMilliseconds: millisecondsInDay},
  [Period.week]: {bucketSeconds: 6 * secondsInHour, lengthMilliseconds: millisecondsInWeek}
};

const perPeriod = (fromLengths: (lengths: Lengths) => number): Record<Period, number> => ({
  [Period.hour]: fromLengths(lengthsByPeriod[Period.hour]),
  [Period.day]: fromLengths(lengthsByPeriod[Period.day]),
  [Period.week]: fromLengths(lengthsByPeriod[Period.week])
});

const bucketSeconds = perPeriod(lengths => lengths.bucketSeconds);

const lengthMilliseconds = perPeriod(lengths => lengths.lengthMilliseconds);

const bucketMilliseconds = perPeriod(lengths => lengths.bucketSeconds * millisecondsInSecond);

const candleCap = perPeriod(lengths => lengths.lengthMilliseconds / (lengths.bucketSeconds * millisecondsInSecond));

type Opened = {readonly openedAt: number};

const lastOf = <Bucket extends Opened>(period: Period, buckets: readonly Bucket[]): readonly Bucket[] =>
  maybe(buckets[buckets.length - 1]).map(({openedAt}) => openedAt - lengthMilliseconds[period]).either(
    since => buckets.filter(({openedAt}) => openedAt > since),
    () => []
  );

type Periods = {
  bucketSeconds: Record<Period, number>;
  lengthMilliseconds: Record<Period, number>;
  bucketMilliseconds: Record<Period, number>;
  candleCap: Record<Period, number>;
  lastOf: <Bucket extends Opened>(period: Period, buckets: readonly Bucket[]) => readonly Bucket[];
};

export const periods: Periods = {bucketSeconds, lengthMilliseconds, bucketMilliseconds, candleCap, lastOf};
