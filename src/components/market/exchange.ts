import {Maybe, has, maybe, streaming} from '@ryandur/sand';
import {actions, reducers, store} from '@components/store';
import {unions} from '@components/unions';
import {HTTPError} from '@transport';
import {coinbase} from './coinbase';
import {coinbaseHistory} from './coinbaseHistory';
import {frameBatch} from './frameBatch';
import type {Paints} from './paints';
import {Period} from './candles';
import {recentTrades} from './recentTrades';
import {MarketAction, marketActions} from './marketActions';
import {MarketMiddleware} from './marketStore';

export type FeedSettings = {
  tradeFeed: string;
  tradeHistory: string;
  tradeProduct: string;
};

type Closer = () => void;

export type ExchangeNeeds = {
  readonly feed: FeedSettings;
  readonly paints: Paints;
  readonly now: () => number;
  readonly onTrouble: Trouble;
};

type MarketSource = {
  feed: Maybe<string>;
  history: Maybe<string>;
  product: string;
  now: () => number;
};

const sourceFrom = ({feed: {tradeFeed, tradeHistory, tradeProduct}, now}: ExchangeNeeds): MarketSource =>
  ({feed: maybe(tradeFeed, has), history: maybe(tradeHistory, has), product: tradeProduct, now});

export type FeedTrouble =
  | {type: 'handshakeRefused'}
  | {type: 'hungUp'}
  | {type: 'historyRefused'; cause: HTTPError}
  | {type: 'candlesRefused'; cause: HTTPError};

type Dispatch = (action: MarketAction) => void;
type Trouble = (trouble: FeedTrouble) => void;

const historyOf = (base: string, product: string, dispatch: Dispatch, onTrouble: Trouble): Closer => {
  const fetching = recentTrades.load(base, product)
    .onSuccess(trades => dispatch(marketActions.historyArrived({trades})))
    .onFailure(cause => {
      dispatch(marketActions.historyRefused());
      onTrouble({type: 'historyRefused', cause});
    });
  return () => fetching.cancel();
};

const candlesFor = (
  {history, product, now}: MarketSource,
  period: Period,
  dispatch: Dispatch,
  onTrouble: Trouble
): Closer => history.either(
  base => {
    const fetching = coinbaseHistory.periodCandles(base, product, coinbaseHistory.periodQuery(period, now()))
      .onSuccess(candles => dispatch(marketActions.candlesArrived({period, candles})))
      .onFailure(cause => {
        dispatch(marketActions.candlesRefused({period}));
        onTrouble({type: 'candlesRefused', cause});
      });
    return () => fetching.cancel();
  },
  () => {
    dispatch(marketActions.candlesRefused({period}));
    return () => undefined;
  });

export type Subscription = {
  address: string;
  product: string;
};

const streamOf = ({address, product}: Subscription, paints: Paints, dispatch: Dispatch, onTrouble: Trouble): Closer => {
  const arriving = frameBatch(paints, dispatch);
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
  {feed, history, product}: MarketSource,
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

type FeedChange =
  | {readonly type: 'feedsOpened'; readonly closers: readonly Closer[]}
  | {readonly type: 'candlesAskedFor'; readonly period: Period; readonly close: Closer}
  | {readonly type: 'released'};

const change = actions.creatorsOf<FeedChange>();

const feedsOpened = change('feedsOpened');
const candlesAskedFor = change('candlesAskedFor');
const released = change('released');

const noFeeds: OpenFeeds = {closers: [], asked: new Map()};

const reduce = reducers.from<OpenFeeds, FeedChange>({
  feedsOpened: (state, {closers}): OpenFeeds => ({...state, closers}),
  candlesAskedFor: (state, {period, close}): OpenFeeds =>
    ({...state, asked: new Map([...state.asked, [period, close]])}),
  released: (): OpenFeeds => noFeeds
});

export const exchange = (needs: ExchangeNeeds): MarketMiddleware => api => {
  const {paints, onTrouble} = needs;
  const market = sourceFrom(needs);
  const feeds = store<OpenFeeds, FeedChange>({slice: {initial: noFeeds, reduce}});
  return next => action => {
    next(action);
    unions.someCaseOf(action, {
      feedRequested: (): void =>
        feeds.dispatch(feedsOpened({closers: opened(market, paints, api.dispatch, onTrouble)})),
      feedReleased: (): void => {
        [...feeds.state.closers, ...feeds.state.asked.values()].forEach(close => close());
        feeds.dispatch(released());
      },
      candlesAsked: ({period}): void => {
        maybe(feeds.state.asked.get(period)).map(close => close());
        feeds.dispatch(candlesAskedFor({period, close: candlesFor(market, period, api.dispatch, onTrouble)}));
      }
    });
  };
};
