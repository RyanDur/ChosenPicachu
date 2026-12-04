import {maybe} from '@ryandur/sand';
import {candles, Period, periods} from '@pages/Demos/Market';
import {madeUpFeed} from '../OpenASocket';
import {thePast} from '../JoinThePast';
import {PressureBucket, pressureShapes} from '../Pressure';
import {
  Drawing,
  DrawnCandles,
  handDrawn,
  handDrawnCandles,
  handDrawnPie,
  handDrawnPressure,
  PieDrawing,
  PressureDrawing
} from '../DrawTheChart';

const shown = 6;
const bucketMilliseconds = periods.bucketMilliseconds[Period.hour];

type Buckets = {
  trades: number;
  liveBuckets: number;
  line: Drawing;
  candles: DrawnCandles;
  pressure: PressureDrawing;
  pie: PieDrawing;
};

const noSides = (openedAt: number): PressureBucket => ({openedAt, bought: 0, sold: 0});

const drawnAfter = (arrived: number): Buckets => {
  const trades = madeUpFeed.tradesAmong(arrived);
  const live = candles.bucketTrades(trades, bucketMilliseconds);
  const drawn = candles.mergeLive(thePast.seeds.fetched, live, Period.hour).slice(-shown);
  const livePressures = pressureShapes.buckets(trades, bucketMilliseconds);
  const pressures = drawn.map(({openedAt}) =>
    maybe(livePressures.find(pressure => pressure.openedAt === openedAt)).orElse(noSides(openedAt)));
  return {
    trades: trades.length,
    liveBuckets: live.length,
    line: handDrawn.ofCloses(drawn.map(({close}) => close)),
    candles: handDrawnCandles.ofCandles(drawn, bucketMilliseconds),
    pressure: handDrawnPressure.ofPressures(pressures, bucketMilliseconds),
    pie: handDrawnPie.ofTotals({
      bought: pressures.reduce((sum, {bought}) => sum + bought, 0),
      sold: pressures.reduce((sum, {sold}) => sum + sold, 0)
    })
  };
};

export const theBuckets = {drawnAfter};
