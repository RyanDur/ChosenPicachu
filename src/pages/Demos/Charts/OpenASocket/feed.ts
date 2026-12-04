import {Connection} from '../../ReaderSettings';
import {MadeUpMessage, madeUpFeed} from './made-up-feed';

type Counts = {
  arrived: number;
  kept: number;
};

export type Feed = Counts & {
  newestFirst: readonly MadeUpMessage[];
  connectionHeard: Connection;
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

const startedOn = (connectionHeard: Connection): Feed =>
  [...Array(4).keys()].reduce(arrival, {arrived: 0, kept: 0, newestFirst: [], connectionHeard});

const initial: Feed = startedOn('open');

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
      return action.connectionHeard === feed.connectionHeard
        ? feed
        : telling({...feed, connectionHeard: action.connectionHeard});
  }
};

const said = ({arrived, kept}: Counts, connection: Connection): string =>
  `${arrived} messages so far: ${kept} kept as trades, ${arrived - kept} dropped.` +
  (connection === 'closed' ? ' The connection is closed, so nothing more arrives by itself.' : '');

export const feed = {
  initial, startedOn, reduce, messageArrived, messageBrought, connectionChanged, said, arrivesEveryMilliseconds: 1500
};
