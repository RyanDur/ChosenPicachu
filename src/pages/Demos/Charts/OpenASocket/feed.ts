import {Connection} from '../../ReaderSettings';
import {MadeUpMessage, madeUpFeed} from './made-up-feed';

type Counts = {
  arrived: number;
  kept: number;
};

type Told = Counts & {connection: Connection};

export type Feed = Counts & {
  newestFirst: readonly MadeUpMessage[];
  told?: Told;
};

export type FeedAction =
  | {type: 'messageArrived'}
  | {type: 'messageSent'; connection: Connection}
  | {type: 'connectionChosen'; connection: Connection};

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
  ({...feed, told: {arrived: feed.arrived, kept: feed.kept, connection}});

const initial: Feed = [...Array(4).keys()].reduce(arrival, {arrived: 0, kept: 0, newestFirst: []});

const messageArrived = (): FeedAction => ({type: 'messageArrived'});
const messageSent = (connection: Connection): FeedAction => ({type: 'messageSent', connection});
const connectionChosen = (connection: Connection): FeedAction => ({type: 'connectionChosen', connection});

const reduce = (feed: Feed, action: FeedAction): Feed => {
  switch (action.type) {
    case 'messageArrived':
      return arrival(feed);
    case 'messageSent':
      return telling(arrival(feed), action.connection);
    case 'connectionChosen':
      return telling(feed, action.connection);
  }
};

const said = ({arrived, kept, connection}: Told): string =>
  `${arrived} messages so far: ${kept} kept as trades, ${arrived - kept} dropped.` +
  (connection === 'closed' ? ' The connection is closed, so nothing more arrives by itself.' : '');

export const feed = {initial, reduce, messageArrived, messageSent, connectionChosen, said, every: 1500};
