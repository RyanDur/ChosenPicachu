import {Maybe, has, nothing, some} from '@ryandur/sand';
import {actions, reducers, store} from '@components/store';
import {Trade} from './coinbase';
import {liveTrades} from './liveTrades';
import {MarketAction, marketActions} from './marketActions';
import type {Paints} from './paints';

type Dispatch = (action: MarketAction) => void;

type FrameBatch = {
  readonly hold: (trade: Trade) => void;
  readonly handOver: () => void;
  readonly discard: () => void;
};

type TradeBatch = {readonly trades: readonly Trade[]; readonly frame: Maybe<number>};

type BatchChange =
  | {readonly type: 'tradeHeld'; readonly trade: Trade}
  | {readonly type: 'paintAsked'; readonly frame: number}
  | {readonly type: 'cleared'};

const change = actions.creatorsOf<BatchChange>();

const tradeHeld = change('tradeHeld');
const paintAsked = change('paintAsked');
const cleared = change('cleared');

const nothingHeld: TradeBatch = {trades: [], frame: nothing()};

const batchAfter = reducers.from<TradeBatch, BatchChange>({
  tradeHeld: (state, {trade}): TradeBatch => ({...state, trades: [...state.trades, trade]}),
  paintAsked: (state, {frame}): TradeBatch => ({...state, frame: some(frame)}),
  cleared: (): TradeBatch => nothingHeld
});

// A socket can deliver several trades between two paints, and a hidden tab doesn't paint at all.
export const batchedPerFrame = (paints: Paints, dispatch: Dispatch): FrameBatch => {
  const batch = store<TradeBatch, BatchChange>({slice: {initial: nothingHeld, reduce: batchAfter}});
  const deliver = (): void => {
    const {trades} = batch.state;
    batch.dispatch(cleared());
    dispatch(marketActions.tradesArrived({trades}));
  };
  const askForAPaint = (): void => {
    const frame = paints.requestAnimationFrame(deliver);
    if (has(batch.state.trades)) batch.dispatch(paintAsked({frame}));
  };
  const handOver = (): void => {
    batch.state.frame.map(frame => {
      paints.cancelAnimationFrame(frame);
      deliver();
    });
  };
  return {
    hold: trade => {
      batch.dispatch(tradeHeld({trade}));
      if (batch.state.trades.length < liveTrades.cap) {
        batch.state.frame.either(() => undefined, askForAPaint);
      } else {
        handOver();
      }
    },
    handOver,
    discard: () => {
      batch.state.frame.map(frame => paints.cancelAnimationFrame(frame));
      batch.dispatch(cleared());
    }
  };
};
