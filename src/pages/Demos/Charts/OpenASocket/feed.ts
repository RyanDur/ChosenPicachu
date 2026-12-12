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
  | {type: 'messageArrived'; written: ChecksWritten}
  | {type: 'messageBrought'; connection: Connection; written: ChecksWritten}
  | {type: 'connectionChanged'; connection: Connection};

type Starting = {count: number; written: ChecksWritten};

const shownAtOnce = 6;

const arrival = (feed: Feed, written: ChecksWritten): Feed => {
  const message = madeUpFeed.messageAt(feed.arrived);
  return {
    ...feed,
    arrived: feed.arrived + 1,
    kept: madeUpFeed.kept(message, written) ? feed.kept + 1 : feed.kept,
    newestFirst: [message, ...feed.newestFirst].slice(0, shownAtOnce)
  };
};

const announcing = (feed: Feed, connection: Connection): Feed =>
  ({...feed, announced: maybe({connection, counts: {arrived: feed.arrived, kept: feed.kept}})});

const heardSilently = (feed: Feed, connection: Connection): Feed => ({...feed, announced: maybe({connection})});

const nothingArrived: Feed = {arrived: 0, kept: 0, newestFirst: [], announced: nothing()};

const startingWith = ({count, written}: Starting): Feed =>
  [...Array(count).keys()].reduce(feed => arrival(feed, written), nothingArrived);

const messageArrived = (written: ChecksWritten): FeedAction => ({type: 'messageArrived', written});
const messageBrought = (connection: Connection, written: ChecksWritten): FeedAction =>
  ({type: 'messageBrought', connection, written});
const connectionChanged = (connection: Connection): FeedAction => ({type: 'connectionChanged', connection});

const reduce = (feed: Feed, action: FeedAction): Feed => unions.caseOf(action, 'type', {
  messageArrived: ({written}): Feed => arrival(feed, written),
  messageBrought: ({connection, written}): Feed => announcing(arrival(feed, written), connection),
  connectionChanged: ({connection}): Feed => feed.announced.either(
    lastAnnounced => lastAnnounced.connection === connection ? feed : announcing(feed, connection),
    () => heardSilently(feed, connection)
  )
});

const said = ({arrived, kept}: Counts, connection: Connection): string =>
  `${arrived} messages so far: ${kept} kept as trades, ${arrived - kept} dropped.` +
  (connection === 'closed' ? ' The connection is closed, so nothing more arrives by itself.' : '');

export const feed = {
  startingWith, reduce, messageArrived, messageBrought, connectionChanged, said, arrivesEveryMilliseconds: 1500
};
