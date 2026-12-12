import {Maybe, maybe, nothing} from '@ryandur/sand';
import {unions} from '@components/unions';
import {ChecksWritten, Connection} from '../../ReaderSettings';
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
  | {type: 'messageArrived'; checksWritten: ChecksWritten}
  | {type: 'messageBrought'; connection: Connection; checksWritten: ChecksWritten}
  | {type: 'connectionChanged'; connection: Connection};

type Starting = {count: number; checksWritten: ChecksWritten};

const shownAtOnce = 6;

const arrival = (feed: Feed, checksWritten: ChecksWritten): Feed => {
  const message = madeUpFeed.messageAt(feed.arrived);
  return {
    ...feed,
    arrived: feed.arrived + 1,
    kept: madeUpFeed.kept(message, checksWritten) ? feed.kept + 1 : feed.kept,
    newestFirst: [message, ...feed.newestFirst].slice(0, shownAtOnce)
  };
};

const announcing = (feed: Feed, connection: Connection): Feed =>
  ({...feed, announced: maybe({connection, counts: {arrived: feed.arrived, kept: feed.kept}})});

const heardSilently = (feed: Feed, connection: Connection): Feed => ({...feed, announced: maybe({connection})});

const nothingArrived: Feed = {arrived: 0, kept: 0, newestFirst: [], announced: nothing()};

const startingWith = ({count, checksWritten}: Starting): Feed =>
  [...Array(count).keys()].reduce(feed => arrival(feed, checksWritten), nothingArrived);

const messageArrived = (checksWritten: ChecksWritten): FeedAction => ({type: 'messageArrived', checksWritten});
const messageBrought = (connection: Connection, checksWritten: ChecksWritten): FeedAction =>
  ({type: 'messageBrought', connection, checksWritten});
const connectionChanged = (connection: Connection): FeedAction => ({type: 'connectionChanged', connection});

const reduce = (feed: Feed, action: FeedAction): Feed => unions.caseOf(action, 'type', {
  messageArrived: ({checksWritten}): Feed => arrival(feed, checksWritten),
  messageBrought: ({connection, checksWritten}): Feed => announcing(arrival(feed, checksWritten), connection),
  connectionChanged: ({connection}): Feed => feed.announced.either(
    lastAnnounced => lastAnnounced.connection === connection ? feed : announcing(feed, connection),
    () => heardSilently(feed, connection)
  )
});

const said = ({arrived, kept}: Counts, connection: Connection): string =>
  `${arrived} messages so far: ${kept} kept as trades, ${arrived - kept} dropped.` +
  (connection === 'closed' ? ' The connection is closed, so nothing more arrives by itself.' : '');

export const feed = {
  nothingArrived, startingWith, reduce, messageArrived, messageBrought, connectionChanged, said,
  arrivesEveryMilliseconds: 1500
};
