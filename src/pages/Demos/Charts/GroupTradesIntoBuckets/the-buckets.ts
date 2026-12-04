import {maybe} from '@ryandur/sand';
import {Candle, candles, Period, periods, Trade} from '@pages/Demos/Market';
import {madeUpFeed} from '../OpenASocket';
import {thePast} from '../JoinThePast';
import {PressureBucket, pressureShapes} from '../Pressure';
import {Drawings, handDrawn, handDrawnCandles, handDrawnPie, handDrawnPressure} from '../DrawTheChart';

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

const drawnAfter = (arrived: number): Drawings => {
  const {trades, live} = liveBucketsAfter(arrived);
  const drawn = candles.mergeLive(thePast.seeds.fetched, live, Period.hour).slice(-shown);
  const livePressures = pressureShapes.buckets(trades, bucketMilliseconds);
  const pressures = drawn.map(({openedAt}) =>
    maybe(livePressures.find(pressure => pressure.openedAt === openedAt)).orElse(noSides(openedAt)));
  return {
    line: handDrawn.ofCloses(drawn.map(({close}) => close)),
    candles: handDrawnCandles.ofCandles(drawn, bucketMilliseconds),
    pressure: handDrawnPressure.ofPressures(pressures, bucketMilliseconds),
    pie: handDrawnPie.ofTotals({
      bought: pressures.reduce((sum, {bought}) => sum + bought, 0),
      sold: pressures.reduce((sum, {sold}) => sum + sold, 0)
    })
  };
};

export const theBuckets = {countedAfter, drawnAfter};
