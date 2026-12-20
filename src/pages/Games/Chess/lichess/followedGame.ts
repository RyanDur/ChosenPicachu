import {has, maybe, Maybe, nothing, some} from '@ryandur/sand';
import {store} from '@components/store';
import {unions} from '@components/unions';
import {HTTPError} from '@transport';
import {TimeLeft} from '../clock';
import {pieces, Side} from '../model';
import {FollowingChange, followingChange} from './followingChange';
import {gameLines, Standing} from './gameLines';
import {Rest} from './minuteOfRest';
import {Heard, openStream, WhyBehind} from './openStream';
import {Opponents} from './opponents';

export type Position = {readonly type: 'position'} & Opponents & Standing;

type GameGone = {
  readonly type: 'signInEnded' | 'notFound' | 'tooFast' | 'notStandard' | 'unreadable';
};

type Behind = {readonly type: 'behind'; readonly why: WhyBehind};

type FollowedBy = {readonly type: 'followedBy'; readonly tab: 'this' | 'another'};

export type GameNews = Position | Behind | GameGone | FollowedBy;

type Asked = {
  readonly lichess: string;
  readonly token: string;
  readonly player: string;
  readonly id: string;
  readonly rest: Rest;
};

type Following = {readonly opponents: Maybe<Opponents>; readonly lastHeard: Maybe<Standing>};

const initial: Following = {opponents: nothing(), lastHeard: nothing()};

const reduce = (following: Following, change: FollowingChange): Following => unions.caseOf(change, 'type', {
  opened: ({opponents}): Following => ({...following, opponents: some(opponents)}),
  stood: ({standing}): Following => ({...following, lastHeard: some(standing)})
});

const goneFor: Partial<Record<HTTPError, GameGone>> = {
  [HTTPError.UNAUTHORIZED]: {type: 'signInEnded'},
  [HTTPError.NOT_FOUND]: {type: 'notFound'},
  // Lichess answers 400 for a game too fast for its Board API
  [HTTPError.BAD_REQUEST]: {type: 'tooFast'}
};

const listen = ({lichess, token, player, id, rest}: Asked, tell: (news: GameNews) => void): () => void => {
  const following = store<Following, FollowingChange>({slice: {initial, reduce}});

  const gone = (news: GameGone): void => {
    stream.letsGo();
    tell(news);
  };

  const stands = (opponents: Opponents, standing: Standing): Heard => {
    const {moves, ending, timeLeft, drawOfferedBy} = standing;
    following.dispatch(followingChange.stood(standing));
    // a game without a clock, or with days for a move, comes with times that say nothing
    const onTheClock = maybe(opponents.clock).and(maybe(timeLeft))
      .mBind(([clock, left]) => unions.someCaseOf(clock, 'type', {wholeGame: (): TimeLeft => left}));
    tell({type: 'position', ...opponents, moves, ending, timeLeft: onTheClock.orElse(undefined), drawOfferedBy});
    return has(ending) ? 'ends' : 'goes on';
  };

  const declined = (opponents: Opponents, by: Side): void => {
    following.state.lastHeard
      .mBind(standing => maybe(standing.drawOfferedBy === pieces.otherSide(by) ? standing : undefined))
      .map(({moves}) => stands(opponents, {moves}));
  };

  const hears = (line: string): Heard => {
    if (gameLines.isFirst(line)) return gameLines.firstIn(line, player).either(
      ({side, opponent, clock, ...standing}): Heard => {
        following.dispatch(followingChange.opened({side, opponent, clock}));
        return stands({side, opponent, clock}, standing) === 'ends' ? 'ends' : 'settles';
      },
      (): Heard => {
        gone({type: gameLines.whyNotOpened(line, player)});
        return 'goes on';
      }
    );
    const heard = following.state.opponents.and(gameLines.nextIn(line))
      .map(([opponents, standing]) => stands(opponents, standing));
    following.state.opponents.and(gameLines.whoDeclinedIn(line)).map(([opponents, by]) => declined(opponents, by));
    return heard.orElse('goes on');
  };

  const stream = openStream.listen<GameGone>(
    {address: `${lichess}/api/board/game/stream/${id}`, token, rest, refusals: goneFor},
    {hears, behind: why => tell({type: 'behind', why}), refused: tell}
  );
  return stream.letsGo;
};

export const followedGame = {listen};
