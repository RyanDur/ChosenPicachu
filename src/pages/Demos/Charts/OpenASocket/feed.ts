import {Connection} from '../../ReaderSettings';
import {MadeUpMessage, madeUpFeed} from './made-up-feed';

type Counts = {
  arrived: number;
  kept: number;
};

export type Feed = Counts & {
  newestFirst: readonly MadeUpMessage[];
  told?: Counts;
};

export type FeedAction =
  | {type: 'messageArrived'}
  | {type: 'messageSent'}
  | {type: 'connectionChanged'};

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

const initial: Feed = [...Array(4).keys()].reduce(arrival, {arrived: 0, kept: 0, newestFirst: []});

const messageArrived = (): FeedAction => ({type: 'messageArrived'});
const messageSent = (): FeedAction => ({type: 'messageSent'});
const connectionChanged = (): FeedAction => ({type: 'connectionChanged'});

const reduce = (feed: Feed, action: FeedAction): Feed => {
  switch (action.type) {
    case 'messageArrived':
      return arrival(feed);
    case 'messageSent':
      return telling(arrival(feed));
    case 'connectionChanged':
      return telling(feed);
  }
};

const said = ({arrived, kept}: Counts, connection: Connection): string =>
  `${arrived} messages so far: ${kept} kept as trades, ${arrived - kept} dropped.` +
  (connection === 'closed' ? ' The connection is closed, so nothing more arrives by itself.' : '');

export const feed = {
  initial, reduce, messageArrived, messageSent, connectionChanged, said, arrivesEveryMilliseconds: 1500
};
