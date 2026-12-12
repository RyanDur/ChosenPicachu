import {Maybe, has, maybe, streaming} from '@ryandur/sand';
import {store} from '@components/store';
import {unions} from '@components/unions';
import type {Paints} from '@page';
import {HTTPError} from '@transport';
import {coinbase} from './coinbase';
import {coinbaseHistory} from './coinbase-history';
import {batchedPerFrame} from './frameBatch';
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

export type Subscription = {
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

type OpenFeeds = {readonly closers: readonly Closer[]; readonly asked: ReadonlyMap<Period, Closer>};

type Opening =
  | {readonly type: 'feedsOpened'; readonly closers: readonly Closer[]}
  | {readonly type: 'candlesAskedFor'; readonly period: Period; readonly close: Closer}
  | {readonly type: 'released'};

const feedsOpened = (closers: readonly Closer[]): Opening => ({type: 'feedsOpened', closers});
const candlesAskedFor = (period: Period, close: Closer): Opening => ({type: 'candlesAskedFor', period, close});
const released = (): Opening => ({type: 'released'});

const noFeeds: OpenFeeds = {closers: [], asked: new Map()};

const opening = (state: OpenFeeds, action: Opening): OpenFeeds => unions.caseOf(action, 'type', {
  feedsOpened: ({closers}): OpenFeeds => ({...state, closers}),
  candlesAskedFor: ({period, close}): OpenFeeds => ({...state, asked: new Map([...state.asked, [period, close]])}),
  released: (): OpenFeeds => noFeeds
});

export const exchange = (environment: Exchange, paints: Paints, onTrouble: Trouble): MarketMiddleware => api => {
  const market = configured(environment);
  const feeds = store<OpenFeeds, Opening>({slice: {initial: noFeeds, reduce: opening}});
  return next => action => {
    next(action);
    unions.someCaseOf(action, 'type', {
      feedRequested: (): void => feeds.dispatch(feedsOpened(opened(market, paints, api.dispatch, onTrouble))),
      feedReleased: (): void => {
        [...feeds.state.closers, ...feeds.state.asked.values()].forEach(close => close());
        feeds.dispatch(released());
      },
      candlesAsked: ({period}): void => {
        maybe(feeds.state.asked.get(period)).map(close => close());
        feeds.dispatch(candlesAskedFor(period, candlesFor(market, period, api.dispatch, onTrouble)));
      }
    });
  };
};
