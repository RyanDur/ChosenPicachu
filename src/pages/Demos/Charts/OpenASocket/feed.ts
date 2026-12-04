import {Maybe, maybe, nothing} from '@ryandur/sand';
import {Connection} from '../../ReaderSettings';
import {MadeUpMessage, madeUpFeed} from './made-up-feed';

type Counts = {
  arrived: number;
  kept: number;
};

type Told = {connection: Connection; counts?: Counts};

export type Feed = Counts & {
  newestFirst: readonly MadeUpMessage[];
  told: Maybe<Told>;
};

export type FeedAction =
  | {type: 'messageArrived'}
  | {type: 'messageBrought'; connection: Connection}
  | {type: 'connectionChanged'; connection: Connection};

const shownAtOnce = 6;

const arrival = (feed: Feed): Feed => {
  const message = madeUpFeed.messageAt(feed.arrived);
  return {
    ...feed,
    arrived: feed.arrived + 1,
    kept: madeUpFeed.kept(message) ? feed.kept + 1 : feed.kept,
    newestFirst: [message, ...feed.newestFirst].slice(0, shownAtOnce)
  };
};

const telling = (feed: Feed, connection: Connection): Feed =>
  ({...feed, told: maybe({connection, counts: {arrived: feed.arrived, kept: feed.kept}})});

const untold = (feed: Feed): Feed => ({...feed, told: feed.told.map(({connection}) => ({connection}))});

const heardSilently = (feed: Feed, connection: Connection): Feed => ({...feed, told: maybe({connection})});

const initial: Feed = [...Array(4).keys()].reduce(arrival, {arrived: 0, kept: 0, newestFirst: [], told: nothing()});

const messageArrived = (): FeedAction => ({type: 'messageArrived'});
const messageBrought = (connection: Connection): FeedAction => ({type: 'messageBrought', connection});
const connectionChanged = (connection: Connection): FeedAction => ({type: 'connectionChanged', connection});

const reduce = (feed: Feed, action: FeedAction): Feed => {
  switch (action.type) {
    case 'messageArrived':
      return arrival(untold(feed));
    case 'messageBrought':
      return telling(arrival(feed), action.connection);
    case 'connectionChanged':
      return feed.told.either(
        lastTold => lastTold.connection === action.connection ? feed : telling(feed, action.connection),
        () => heardSilently(feed, action.connection)
      );
  }
};

const said = ({arrived, kept}: Counts, connection: Connection): string =>
  `${arrived} messages so far: ${kept} kept as trades, ${arrived - kept} dropped.` +
  (connection === 'closed' ? ' The connection is closed, so nothing more arrives by itself.' : '');

export const feed = {
  initial, reduce, messageArrived, messageBrought, connectionChanged, said, arrivesEveryMilliseconds: 1500
};
