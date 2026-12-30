import {has, maybe, Maybe, nothing, Result, some} from '@ryandur/sand';
import {reducers, store} from '@components/store';
import {unions} from '@components/unions';
import {HTTPError} from '@transport';
import {TimeLeft} from '@components/chess/clock';
import {pieces, Side} from '@components/chess';
import {followedChat, ChatReadFailure} from './followedChat';
import {FollowedGameChange, followedGameChange} from './followedGameChange';
import {ChatLine, gameChat, NamedLine} from './gameChat';
import {gameLines, Standing} from './gameLines';
import {Rest} from '../requestQueue';
import {LineVerdict, openStream, LagReason} from '../openStream';
import {Opponents} from '../opponents';
import {MissingLinesReason} from './missingLinesReason';

export type Position = {readonly type: 'position'} & Opponents & Standing;

type GameGone = {
  readonly type: 'signInEnded' | 'notFound' | 'tooFast' | 'notStandard' | 'unreadable';
};

type FellBehind = {readonly type: 'fellBehind'; readonly why: LagReason};

type FollowedBy = {readonly type: 'followedBy'; readonly tab: 'this' | 'another'};

export type Chat = {
  readonly lines: readonly ChatLine[];
  readonly missing?: MissingLinesReason;
  readonly isAwaited?: boolean;
  readonly isNotReadYet?: boolean;
};

type ChatTold = {readonly type: 'chat'} & Omit<Chat, 'isNotReadYet'>;

type ChatAskedFor = {readonly type: 'chatAskedFor'};

type ChatWithheld = {readonly type: 'chatWithheld'};

export type GameNews = Position | ChatTold | ChatAskedFor | ChatWithheld | FellBehind | GameGone | FollowedBy;

type GameStreamRequest = {
  readonly lichess: string;
  readonly token: string;
  readonly player: string;
  readonly id: string;
  readonly rest: Rest;
  readonly readsChat: (leaving: AbortSignal) => Result.Async<readonly NamedLine[], ChatReadFailure | 'withheld'>;
  readonly shown: () => readonly ChatLine[];
};

type FollowedGame = {readonly opponents: Maybe<Opponents>; readonly lastHeard: Maybe<Standing>};

const initial: FollowedGame = {opponents: nothing(), lastHeard: nothing()};

const reduce = reducers.from<FollowedGame, FollowedGameChange>({
  opened: (followed, {opponents}): FollowedGame => ({...followed, opponents: some(opponents)}),
  stood: (followed, {standing}): FollowedGame => ({...followed, lastHeard: some(standing)})
});

const goneFor: Partial<Record<HTTPError, GameGone>> = {
  [HTTPError.UNAUTHORIZED]: {type: 'signInEnded'},
  [HTTPError.NOT_FOUND]: {type: 'notFound'},
  // Lichess answers 400 for a game too fast for its Board API
  [HTTPError.BAD_REQUEST]: {type: 'tooFast'}
};

const listen = (
  {lichess, token, player, id, rest, readsChat, shown}: GameStreamRequest, tell: (news: GameNews) => void
): () => void => {
  const followed = store<FollowedGame, FollowedGameChange>({slice: {initial, reduce}});
  const lettingGo = new AbortController();

  const personAcross = (): Maybe<string> => followed.state.opponents
    .mBind(({opponent}) => unions.someCaseOf(opponent, {person: ({name}): Maybe<string> => maybe(name)}))
    .mBind(name => name);

  const chat = followedChat({
    reads: readsChat,
    tell: ({lines, ...news}) => void personAcross().map(opponent =>
      tell({type: 'chat', lines: gameChat.between({player, opponent}, lines), ...news})),
    withheld: () => tell({type: 'chatWithheld'}),
    leaving: lettingGo.signal
  });

  const letsGo = (): void => {
    lettingGo.abort();
    stream.letsGo();
  };

  const stands = (opponents: Opponents, standing: Standing): LineVerdict => {
    const {moves, ending, timeLeft, drawOfferedBy} = standing;
    followed.dispatch(followedGameChange.stood({standing}));
    // a game without a clock, or with days for a move, comes with times that say nothing
    const onTheClock = maybe(opponents.clock).and(maybe(timeLeft))
      .mBind(([clock, left]) => unions.someCaseOf(clock, {wholeGame: (): TimeLeft => left}));
    tell({type: 'position', ...opponents, moves, ending, timeLeft: onTheClock.orElse(undefined), drawOfferedBy});
    return has(ending) ? 'ends' : 'goes on';
  };

  const declined = (opponents: Opponents, by: Side): void => {
    followed.state.lastHeard
      .mBind(standing => maybe(standing.drawOfferedBy === pieces.otherSide(by) ? standing : undefined))
      .map(({moves}) => stands(opponents, {moves}));
  };

  const hears = (line: string): LineVerdict => {
    if (gameLines.isFirst(line)) return gameLines.firstIn(line, player).either(
      ({side, opponent, clock, ...standing}): LineVerdict => {
        followed.dispatch(followedGameChange.opened({opponents: {side, opponent, clock}}));
        personAcross().map(opponent => chat.opened(gameChat.saidBy({player, opponent}, shown())));
        return stands({side, opponent, clock}, standing) === 'ends' ? 'ends' : 'settles';
      },
      (): LineVerdict => {
        tell({type: gameLines.unopenedReason(line, player)});
        return 'ends';
      }
    );
    personAcross().and(gameChat.saidIn(line))
      .mBind(([opponent, said]) => maybe(gameChat.isSaidBy({player, opponent}, said) ? said : undefined))
      .map(said => chat.hears(said));
    const heard = followed.state.opponents.and(gameLines.nextIn(line))
      .map(([opponents, standing]) => stands(opponents, standing));
    followed.state.opponents.and(gameLines.whoDeclinedIn(line)).map(([opponents, by]) => declined(opponents, by));
    return heard.orElse('goes on');
  };

  const stream = openStream.listen<GameGone>(
    {address: `${lichess}/api/board/game/stream/${id}`, token, rest, refusals: goneFor},
    {hears, behind: why => tell({type: 'fellBehind', why}), refused: tell}
  );
  return letsGo;
};

export const gameStream = {listen};
