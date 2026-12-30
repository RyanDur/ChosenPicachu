import {maybe} from '@ryandur/sand';
import {Trade} from '@components/market';
import {Candle, candles, Period, periods} from '@components/market/candles';
import {madeUpFeed} from '../../tradeSocketPart';
import {thePast} from '../../tradeHistoryPart';
import {PressureBucket, pressureShapes} from '../../Pressure';
import {pieShapes} from '../../Pie';
import {
  ChartDrawings, handDrawnLine, handDrawnCandles, handDrawnPie, handDrawnPressure
} from '../../chartDrawingPart/drawings';

const shown = 6;
const bucketMilliseconds = periods.bucketMilliseconds[Period.hour];

type Counted = {
  trades: number;
  liveBuckets: number;
};

const noSides = (openedAt: number): PressureBucket => ({openedAt, bought: 0, sold: 0});

type Arrived = {
  trades: readonly Trade[];
  live: readonly Candle[];
};

const liveBucketsAfter = (arrived: number): Arrived => {
  const trades = madeUpFeed.tradesAmong(arrived);
  return {trades, live: candles.bucketTrades(trades, bucketMilliseconds)};
};

const countedAfter = (arrived: number): Counted => {
  const {trades, live} = liveBucketsAfter(arrived);
  return {trades: trades.length, liveBuckets: live.length};
};

const drawnAfter = (arrived: number): ChartDrawings => {
  const {trades, live} = liveBucketsAfter(arrived);
  const drawn = candles.mergeLive(thePast.seeds['async-result'].fetched, live, Period.hour).slice(-shown);
  const livePressures = pressureShapes.buckets(trades, bucketMilliseconds);
  const pressures = drawn.map(({openedAt}) =>
    maybe(livePressures.find(pressure => pressure.openedAt === openedAt)).orElse(noSides(openedAt)));
  return {
    line: handDrawnLine.ofCloses(drawn.map(({close}) => close)),
    candles: handDrawnCandles.of(drawn, bucketMilliseconds),
    pressure: handDrawnPressure.of(pressures, bucketMilliseconds),
    pie: handDrawnPie.ofTotals(pieShapes.sideTotals(trades))
  };
};

export const theBuckets = {countedAfter, drawnAfter};
