import {has, maybe, Maybe, nothing, some} from '@ryandur/sand';
import {store} from '@components/store';
import {unions} from '@components/unions';
import {http, HTTPError} from '@transport';
import {TimeLeft} from '../clock';
import {pieces, Side} from '../model';
import {bearing} from './bearing';
import {FollowingChange, followingChange} from './followingChange';
import {gameLines, Standing} from './gameLines';
import {Rest} from './minuteOfRest';
import {Opponents} from './opponents';

export type Position = {readonly type: 'position'} & Opponents & Standing;

type GameGone = {
  readonly type: 'signInEnded' | 'notFound' | 'tooFast' | 'notStandard' | 'unreadable';
};

type Behind = {readonly type: 'behind'; readonly why: 'busy' | 'silent'};

type FollowedBy = {readonly type: 'followedBy'; readonly tab: 'this' | 'another'};

export type GameNews = Position | Behind | GameGone | FollowedBy;

type Asked = {
  readonly lichess: string;
  readonly token: string;
  readonly player: string;
  readonly id: string;
  readonly rest: Rest;
};

type Following = {
  readonly linesHeard: number;
  readonly isOpen: boolean;
  readonly drops: number;
  readonly opponents: Maybe<Opponents>;
  readonly lastHeard: Maybe<Standing>;
  readonly ended: boolean;
};

const reduce = (following: Following, change: FollowingChange): Following => unions.caseOf(change, 'type', {
  lineHeard: (): Following => ({
    ...following, linesHeard: following.linesHeard + 1, drops: following.isOpen ? 0 : following.drops
  }),
  opened: ({opponents}): Following => ({...following, isOpen: true, opponents: some(opponents)}),
  stood: ({standing}): Following => ({...following, lastHeard: some(standing)}),
  finished: (): Following => ({...following, ended: true}),
  dropped: (): Following => ({...following, isOpen: false, drops: following.drops + 1}),
  letGo: (): Following => ({...following, ended: true})
});

// Lichess sends an empty line about every seven seconds, "to prevent the client and proxies from closing the stream"
const silenceInMilliseconds = 20_000;

const firstWaitInMilliseconds = 1000;

const longestWaitInMilliseconds = 60_000;

const goneFor: Partial<Record<HTTPError, GameGone>> = {
  [HTTPError.UNAUTHORIZED]: {type: 'signInEnded'},
  [HTTPError.NOT_FOUND]: {type: 'notFound'},
  // Lichess answers 400 for a game too fast for its Board API
  [HTTPError.BAD_REQUEST]: {type: 'tooFast'}
};

const millisecondsToWait = (drops: number): number =>
  Math.min(longestWaitInMilliseconds, firstWaitInMilliseconds * 2 ** (drops - 1));

const listen = ({lichess, token, player, id, rest}: Asked, tell: (news: GameNews) => void): () => void => {
  const initial: Following = {
    linesHeard: 0, isOpen: false, drops: 0, opponents: nothing(), lastHeard: nothing(), ended: false
  };
  const following = store<Following, FollowingChange>({slice: {initial, reduce}});
  const lettingGo = new AbortController();

  const gone = (news: GameGone): void => {
    following.dispatch(followingChange.letGo());
    lettingGo.abort();
    tell(news);
  };

  const stands = (opponents: Opponents, standing: Standing): void => {
    const {moves, ending, timeLeft, drawOfferedBy} = standing;
    following.dispatch(followingChange.stood(standing));
    if (has(ending)) following.dispatch(followingChange.finished());
    // a game without a clock, or with days for a move, comes with times that say nothing
    const onTheClock = maybe(opponents.clock).and(maybe(timeLeft))
      .mBind(([clock, left]) => unions.someCaseOf(clock, 'type', {wholeGame: (): TimeLeft => left}));
    tell({type: 'position', ...opponents, moves, ending, timeLeft: onTheClock.orElse(undefined), drawOfferedBy});
  };

  const declined = (opponents: Opponents, by: Side): void => {
    following.state.lastHeard
      .mBind(standing => maybe(standing.drawOfferedBy === pieces.otherSide(by) ? standing : undefined))
      .map(({moves}) => stands(opponents, {moves}));
  };

  const hears = (line: string): void => {
    if (gameLines.isFirst(line)) {
      gameLines.firstIn(line, player).either(
        ({side, opponent, clock, ...standing}) => {
          following.dispatch(followingChange.opened({side, opponent, clock}));
          stands({side, opponent, clock}, standing);
        },
        () => gone({type: gameLines.whyNotOpened(line, player)})
      );
      return;
    }
    following.state.opponents.and(gameLines.nextIn(line)).map(([opponents, standing]) => stands(opponents, standing));
    following.state.opponents.and(gameLines.whoDeclinedIn(line)).map(([opponents, by]) => declined(opponents, by));
  };

  const rests = (): void => {
    tell({type: 'behind', why: 'busy'});
    rest.whenOver(opens);
  };

  const dropped = (error: HTTPError): void => {
    if (following.state.ended) return;
    rest.told(error);
    maybe(goneFor[error]).either(gone, () => {
      following.dispatch(followingChange.dropped());
      if (rest.isOn()) return rests();
      tell({type: 'behind', why: 'silent'});
      setTimeout(opens, millisecondsToWait(following.state.drops));
    });
  };

  const opens = (): void => {
    if (following.state.ended) return;
    if (rest.isOn()) return rests();
    const connection = new AbortController();
    const listens = (): void => {
      const {linesHeard} = following.state;
      setTimeout(() => {
        if (following.state.linesHeard === linesHeard) connection.abort();
      }, silenceInMilliseconds);
    };
    lettingGo.signal.addEventListener('abort', () => connection.abort(), {signal: connection.signal});
    listens();
    http.lines(`${lichess}/api/board/game/stream/${id}`, line => {
      if (following.state.ended) return;
      following.dispatch(followingChange.lineHeard());
      listens();
      hears(line);
    }, {...bearing(token), signal: connection.signal})
      .onSuccess(() => dropped(HTTPError.NETWORK_ERROR))
      .onFailure(dropped);
  };

  opens();
  return () => {
    following.dispatch(followingChange.letGo());
    lettingGo.abort();
  };
};

export const followedGame = {listen};
