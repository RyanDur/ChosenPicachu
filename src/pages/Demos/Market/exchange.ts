import {Maybe, has, maybe, nothing, some, streaming} from '@ryandur/sand';
import {store} from '@components/store';
import type {Paints} from '@page';
import {HTTPError} from '@transport';
import {coinbase, Trade} from './coinbase';
import {coinbaseHistory} from './coinbase-history';
import {liveTrades} from './live-trades';
import {Period} from './Period';
import {recentTrades} from './recent-trades';
import {MarketAction, marketActions} from './marketActions';
import {MarketMiddleware} from './marketStore';

export type Exchange = {
  tradeFeed: string;
  tradeHistory: string;
  tradeProduct: string;
};

type Closer = () => void;

type Configured = {
  feed: Maybe<string>;
  history: Maybe<string>;
  product: string;
};

const configured = ({tradeFeed, tradeHistory, tradeProduct}: Exchange): Configured =>
  ({feed: maybe(tradeFeed, has), history: maybe(tradeHistory, has), product: tradeProduct});

export type FeedTrouble =
  | {type: 'handshakeRefused'}
  | {type: 'hungUp'}
  | {type: 'historyRefused'; cause: HTTPError}
  | {type: 'candlesRefused'; cause: HTTPError};

type Dispatch = (action: MarketAction) => void;
type Trouble = (trouble: FeedTrouble) => void;

type FrameBatch = {
  readonly hold: (trade: Trade) => void;
  readonly handOver: () => void;
  readonly discard: () => void;
};

type Held = {readonly trades: readonly Trade[]; readonly frame: Maybe<number>};

type Holding =
  | {readonly type: 'held'; readonly trade: Trade}
  | {readonly type: 'framed'; readonly frame: number}
  | {readonly type: 'emptied'};

const heldTrade = (trade: Trade): Holding => ({type: 'held', trade});
const framed = (frame: number): Holding => ({type: 'framed', frame});
const emptied = (): Holding => ({type: 'emptied'});

const nothingHeld: Held = {trades: [], frame: nothing()};

const holding = (state: Held, action: Holding): Held => {
  switch (action.type) {
    case 'held':
      return {...state, trades: [...state.trades, action.trade]};
    case 'framed':
      return {...state, frame: some(action.frame)};
    case 'emptied':
      return nothingHeld;
  }
};

// A socket can deliver several trades between two paints, and a hidden tab doesn't paint at all.
const batchedPerFrame = (paints: Paints, dispatch: Dispatch): FrameBatch => {
  const batch = store<Held, Holding>({slice: {initial: nothingHeld, reduce: holding}});
  const deliver = (): void => {
    const {trades} = batch.state;
    batch.dispatch(emptied());
    dispatch(marketActions.tradesArrived(trades));
  };
  const askForAPaint = (): void => {
    const frame = paints.requestAnimationFrame(deliver);
    if (has(batch.state.trades)) batch.dispatch(framed(frame));
  };
  const handOver = (): void => {
    batch.state.frame.map(frame => {
      paints.cancelAnimationFrame(frame);
      deliver();
    });
  };
  return {
    hold: trade => {
      batch.dispatch(heldTrade(trade));
      if (batch.state.trades.length < liveTrades.cap) {
        batch.state.frame.either(() => undefined, askForAPaint);
      } else {
        handOver();
      }
    },
    handOver,
    discard: () => {
      batch.state.frame.map(frame => paints.cancelAnimationFrame(frame));
      batch.dispatch(emptied());
    }
  };
};

const historyOf = (base: string, product: string, dispatch: Dispatch, onTrouble: Trouble): Closer => {
  const fetching = recentTrades.load(base, product)
    .onSuccess(trades => dispatch(marketActions.historyArrived(trades)))
    .onFailure(cause => {
      dispatch(marketActions.historyRefused());
      onTrouble({type: 'historyRefused', cause});
    });
  return () => fetching.cancel();
};

const candlesFor = (
  {history, product}: Configured,
  period: Period,
  dispatch: Dispatch,
  onTrouble: Trouble
): Closer => history.either(
  base => {
    const fetching = coinbaseHistory.periodCandles(base, product, coinbaseHistory.periodQuery(period, new Date()))
      .onSuccess(candles => dispatch(marketActions.candlesArrived(period, candles)))
      .onFailure(cause => {
        dispatch(marketActions.candlesRefused(period));
        onTrouble({type: 'candlesRefused', cause});
      });
    return () => fetching.cancel();
  },
  () => {
    dispatch(marketActions.candlesRefused(period));
    return () => undefined;
  });

type Subscription = {
  address: string;
  product: string;
};

const streamOf = ({address, product}: Subscription, paints: Paints, dispatch: Dispatch, onTrouble: Trouble): Closer => {
  const arriving = batchedPerFrame(paints, dispatch);
  const stream = streaming(address, (): FeedTrouble => ({type: 'handshakeRefused'}))
    .onOpen(socket => {
      socket.send(coinbase.subscribeTo(product));
      dispatch(marketActions.feedOpened());
    })
    .onMessage(event => coinbase.decodeTrade(event.data)
      .map(arriving.hold))
    .onClose(() => {
      arriving.handOver();
      dispatch(marketActions.feedFailed());
      onTrouble({type: 'hungUp'});
    })
    .onFailure(trouble => {
      dispatch(marketActions.feedFailed());
      onTrouble(trouble);
    });
  return () => {
    arriving.discard();
    stream.close();
  };
};

const opened = (
  {feed, history, product}: Configured,
  paints: Paints,
  dispatch: Dispatch,
  onTrouble: Trouble
): readonly Closer[] => [
  ...history.either(base => [historyOf(base, product, dispatch, onTrouble)], () => {
    dispatch(marketActions.historyUnasked());
    return [];
  }),
  ...feed.either(address => [streamOf({address, product}, paints, dispatch, onTrouble)], () => [])
];

type Open = {readonly closers: readonly Closer[]; readonly asked: ReadonlyMap<Period, Closer>};

type Opening =
  | {readonly type: 'feedOpened'; readonly closers: readonly Closer[]}
  | {readonly type: 'periodAsked'; readonly period: Period; readonly close: Closer}
  | {readonly type: 'allClosed'};

const feedOpenedWith = (closers: readonly Closer[]): Opening => ({type: 'feedOpened', closers});
const periodAsked = (period: Period, close: Closer): Opening => ({type: 'periodAsked', period, close});
const allClosed = (): Opening => ({type: 'allClosed'});

const nothingOpen: Open = {closers: [], asked: new Map()};

const opening = (state: Open, action: Opening): Open => {
  switch (action.type) {
    case 'feedOpened':
      return {...state, closers: action.closers};
    case 'periodAsked':
      return {...state, asked: new Map([...state.asked, [action.period, action.close]])};
    case 'allClosed':
      return nothingOpen;
  }
};

export const exchange = (environment: Exchange, paints: Paints, onTrouble: Trouble): MarketMiddleware => api => {
  const market = configured(environment);
  const open = store<Open, Opening>({slice: {initial: nothingOpen, reduce: opening}});
  return next => action => {
    next(action);
    switch (action.type) {
      case 'feedRequested':
        open.dispatch(feedOpenedWith(opened(market, paints, api.dispatch, onTrouble)));
        break;
      case 'feedReleased':
        [...open.state.closers, ...open.state.asked.values()].forEach(close => close());
        open.dispatch(allClosed());
        break;
      case 'candlesAsked':
        maybe(open.state.asked.get(action.period)).map(close => close());
        open.dispatch(periodAsked(action.period, candlesFor(market, action.period, api.dispatch, onTrouble)));
        break;
      default:
        break;
    }
  };
};
