import {Maybe, maybe, nothing} from '@ryandur/sand';
import {Connection} from '../../ReaderSettings';
import {MadeUpMessage, madeUpFeed} from './made-up-feed';

type Counts = {
  arrived: number;
  kept: number;
};

type Announced = {connection: Connection; counts?: Counts};

export type Feed = Counts & {
  newestFirst: readonly MadeUpMessage[];
  announced: Maybe<Announced>;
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

const announcing = (feed: Feed, connection: Connection): Feed =>
  ({...feed, announced: maybe({connection, counts: {arrived: feed.arrived, kept: feed.kept}})});

const heardSilently = (feed: Feed, connection: Connection): Feed => ({...feed, announced: maybe({connection})});

const startingWith = (count: number): Feed => [...Array(count).keys()]
  .reduce(arrival, {arrived: 0, kept: 0, newestFirst: [], announced: nothing()});

const messageArrived = (): FeedAction => ({type: 'messageArrived'});
const messageBrought = (connection: Connection): FeedAction => ({type: 'messageBrought', connection});
const connectionChanged = (connection: Connection): FeedAction => ({type: 'connectionChanged', connection});

const reduce = (feed: Feed, action: FeedAction): Feed => {
  switch (action.type) {
    case 'messageArrived':
      return arrival(feed);
    case 'messageBrought':
      return announcing(arrival(feed), action.connection);
    case 'connectionChanged':
      return feed.announced.either(
        lastAnnounced => lastAnnounced.connection === action.connection ? feed : announcing(feed, action.connection),
        () => heardSilently(feed, action.connection)
      );
  }
};

const said = ({arrived, kept}: Counts, connection: Connection): string =>
  `${arrived} messages so far: ${kept} kept as trades, ${arrived - kept} dropped.` +
  (connection === 'closed' ? ' The connection is closed, so nothing more arrives by itself.' : '');

export const feed = {
  startingWith, reduce, messageArrived, messageBrought, connectionChanged, said, arrivesEveryMilliseconds: 1500
};
