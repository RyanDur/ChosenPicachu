import {Maybe, has, nothing, some} from '@ryandur/sand';
import {store} from '@components/store';
import {unions} from '@components/unions';
import type {Paints} from '@page';
import {Trade} from './coinbase';
import {liveTrades} from './live-trades';
import {MarketAction, marketActions} from './marketActions';

type Dispatch = (action: MarketAction) => void;

type FrameBatch = {
  readonly hold: (trade: Trade) => void;
  readonly handOver: () => void;
  readonly discard: () => void;
};

type Held = {readonly trades: readonly Trade[]; readonly frame: Maybe<number>};

type Holding =
  | {readonly type: 'tradeHeld'; readonly trade: Trade}
  | {readonly type: 'paintAsked'; readonly frame: number}
  | {readonly type: 'cleared'};

const tradeHeld = (trade: Trade): Holding => ({type: 'tradeHeld', trade});
const paintAsked = (frame: number): Holding => ({type: 'paintAsked', frame});
const cleared = (): Holding => ({type: 'cleared'});

const nothingHeld: Held = {trades: [], frame: nothing()};

const holding = (state: Held, action: Holding): Held => unions.caseOf(action, 'type', {
  tradeHeld: ({trade}): Held => ({...state, trades: [...state.trades, trade]}),
  paintAsked: ({frame}): Held => ({...state, frame: some(frame)}),
  cleared: (): Held => nothingHeld
});

// A socket can deliver several trades between two paints, and a hidden tab doesn't paint at all.
export const batchedPerFrame = (paints: Paints, dispatch: Dispatch): FrameBatch => {
  const batch = store<Held, Holding>({slice: {initial: nothingHeld, reduce: holding}});
  const deliver = (): void => {
    const {trades} = batch.state;
    batch.dispatch(cleared());
    dispatch(marketActions.tradesArrived(trades));
  };
  const askForAPaint = (): void => {
    const frame = paints.requestAnimationFrame(deliver);
    if (has(batch.state.trades)) batch.dispatch(paintAsked(frame));
  };
  const handOver = (): void => {
    batch.state.frame.map(frame => {
      paints.cancelAnimationFrame(frame);
      deliver();
    });
  };
  return {
    hold: trade => {
      batch.dispatch(tradeHeld(trade));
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
