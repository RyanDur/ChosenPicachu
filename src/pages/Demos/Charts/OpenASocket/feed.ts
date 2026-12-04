import {Maybe, maybe, nothing} from '@ryandur/sand';
import {Connection} from '../../ReaderSettings';
import {MadeUpMessage, madeUpFeed} from './made-up-feed';

type Counts = {
  arrived: number;
  kept: number;
};

export type Feed = Counts & {
  newestFirst: readonly MadeUpMessage[];
  connectionHeard: Maybe<Connection>;
  told?: Counts;
};

export type FeedAction =
  | {type: 'messageArrived'}
  | {type: 'messageBrought'}
  | {type: 'connectionChanged'; connectionHeard: Connection};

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

const telling = (feed: Feed): Feed => ({...feed, told: {arrived: feed.arrived, kept: feed.kept}});

const initial: Feed =
  [...Array(4).keys()].reduce(arrival, {arrived: 0, kept: 0, newestFirst: [], connectionHeard: nothing()});

const heard = (feed: Feed, connection: Connection): Feed => ({...feed, connectionHeard: maybe(connection)});

const messageArrived = (): FeedAction => ({type: 'messageArrived'});
const messageBrought = (): FeedAction => ({type: 'messageBrought'});
const connectionChanged = (connectionHeard: Connection): FeedAction => ({type: 'connectionChanged', connectionHeard});

const reduce = (feed: Feed, action: FeedAction): Feed => {
  switch (action.type) {
    case 'messageArrived':
      return arrival(feed);
    case 'messageBrought':
      return telling(arrival(feed));
    case 'connectionChanged':
      return feed.connectionHeard.either(
        lastHeard => lastHeard === action.connectionHeard ? feed : telling(heard(feed, action.connectionHeard)),
        () => heard(feed, action.connectionHeard)
      );
  }
};

const said = ({arrived, kept}: Counts, connection: Connection): string =>
  `${arrived} messages so far: ${kept} kept as trades, ${arrived - kept} dropped.` +
  (connection === 'closed' ? ' The connection is closed, so nothing more arrives by itself.' : '');

export const feed = {
  initial, reduce, messageArrived, messageBrought, connectionChanged, said, arrivesEveryMilliseconds: 1500
};
