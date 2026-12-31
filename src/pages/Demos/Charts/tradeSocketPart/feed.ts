import {Maybe, maybe, nothing} from '@ryandur/sand';
import {actions, reducers} from '@components/store';
import {CheckWay, Connection} from '../../readerSettings';
import {MadeUpMessage, madeUpFeed} from './madeUpFeed';

type Counts = {
  arrived: number;
  kept: number;
};

type Announcement = {connection: Connection; counts?: Counts};

export type Feed = Counts & {
  newestFirst: readonly MadeUpMessage[];
  announcement: Maybe<Announcement>;
};

export type FeedAction =
  | {type: 'messageArrived'; checkWay: CheckWay}
  | {type: 'messageBrought'; connection: Connection; checkWay: CheckWay}
  | {type: 'connectionChanged'; connection: Connection};

type FeedStart = {count: number; checkWay: CheckWay};

const shownAtOnce = 6;

const arrival = (feed: Feed, checkWay: CheckWay): Feed => {
  const message = madeUpFeed.messageAt(feed.arrived);
  return {
    ...feed,
    arrived: feed.arrived + 1,
    kept: madeUpFeed.kept(message, checkWay) ? feed.kept + 1 : feed.kept,
    newestFirst: [message, ...feed.newestFirst].slice(0, shownAtOnce)
  };
};

const announcing = (feed: Feed, connection: Connection): Feed =>
  ({...feed, announcement: maybe({connection, counts: {arrived: feed.arrived, kept: feed.kept}})});

const heardSilently = (feed: Feed, connection: Connection): Feed => ({...feed, announcement: maybe({connection})});

const nothingArrived: Feed = {arrived: 0, kept: 0, newestFirst: [], announcement: nothing()};

const startingWith = ({count, checkWay}: FeedStart): Feed =>
  [...Array(count).keys()].reduce(feed => arrival(feed, checkWay), nothingArrived);

const action = actions.creatorsOf<FeedAction>();

const messageArrived = action('messageArrived');
const messageBrought = action('messageBrought');
const connectionChanged = action('connectionChanged');

const reduce = reducers.from<Feed, FeedAction>({
  messageArrived: (feed, {checkWay}): Feed => arrival(feed, checkWay),
  messageBrought: (feed, {connection, checkWay}): Feed => announcing(arrival(feed, checkWay), connection),
  connectionChanged: (feed, {connection}): Feed => feed.announcement.either(
    lastAnnounced => lastAnnounced.connection === connection ? feed : announcing(feed, connection),
    () => heardSilently(feed, connection)
  )
});

const said = ({arrived, kept}: Counts, connection: Connection): string =>
  `${arrived} messages so far: ${kept} kept as trades, ${arrived - kept} dropped.` +
  (connection === 'closed' ? ' The connection is closed, so nothing more arrives by itself.' : '');

const announced = ({announcement}: Feed): string => announcement
  .mBind(({connection, counts}) => maybe(counts).map(counted => said(counted, connection)))
  .orElse('');

export const feed = {
  nothingArrived, startingWith, reduce, messageArrived, messageBrought, connectionChanged, said, announced,
  arrivesEveryMilliseconds: 1500
};
