import {candles, Period} from '@pages/Demos/Market';
import {madeUpFeed} from '../OpenASocket';
import {thePast} from '../JoinThePast';
import {Drawing, handDrawn} from '../DrawTheChart';

const shown = 6;

type Buckets = {
  trades: number;
  liveBuckets: number;
  line: Drawing;
};

const drawnAfter = (arrived: number): Buckets => {
  const live = thePast.liveCandlesFrom(arrived);
  const drawn = candles.mergeLive(thePast.seeds.fetched, live, Period.hour).slice(-shown);
  return {
    trades: madeUpFeed.tradesAmong(arrived).length,
    liveBuckets: live.length,
    line: handDrawn.ofCloses(drawn.map(({close}) => close))
  };
};

export const theBuckets = {drawnAfter};
