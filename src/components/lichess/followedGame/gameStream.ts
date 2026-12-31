import {has, maybe, Maybe, nothing, Result, some} from '@ryandur/sand';
import {reducers, store} from '@components/store';
import {unions} from '@components/unions';
import {HTTPError} from '@transport';
import {TimeLeft} from '@components/chess/clock';
import {pieces, Side} from '@components/chess/pieces';
import {followedChat, ChatReadFailure} from './followedChat';
import {FollowedGameChange, followedGameChange} from './followedGameChange';
import {ChatLine, gameChat, NamedLine} from './gameChat';
import {gameLines, Standing} from './gameLines';
import {LineVerdict, openStream, LagReason, StreamWaits} from '../openStream';
import {Pairing} from '../pairing';
import {MissingLinesReason} from './missingLinesReason';

export type PositionNews = {readonly type: 'position'} & Pairing & Standing;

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

type ChatUpdate = {readonly type: 'chat'} & Omit<Chat, 'isNotReadYet'>;

type ChatAskedFor = {readonly type: 'chatAskedFor'};

type ChatWithheld = {readonly type: 'chatWithheld'};

export type GameNews = PositionNews | ChatUpdate | ChatAskedFor | ChatWithheld | FellBehind | GameGone | FollowedBy;

type GameStreamRequest = StreamWaits & {
  readonly lichess: string;
  readonly token: string;
  readonly player: string;
  readonly id: string;
  readonly readsChat: (leaving: AbortSignal) => Result.Async<readonly NamedLine[], ChatReadFailure | 'withheld'>;
  readonly shown: () => readonly ChatLine[];
};

type FollowedGame = {readonly pairing: Maybe<Pairing>; readonly lastHeard: Maybe<Standing>};

const initial: FollowedGame = {pairing: nothing(), lastHeard: nothing()};

const reduce = reducers.from<FollowedGame, FollowedGameChange>({
  opened: (followed, {pairing}): FollowedGame => ({...followed, pairing: some(pairing)}),
  stood: (followed, {standing}): FollowedGame => ({...followed, lastHeard: some(standing)})
});

const goneFor: Partial<Record<HTTPError, GameGone>> = {
  [HTTPError.UNAUTHORIZED]: {type: 'signInEnded'},
  [HTTPError.NOT_FOUND]: {type: 'notFound'},
  // Lichess answers 400 for a game too fast for its Board API
  [HTTPError.BAD_REQUEST]: {type: 'tooFast'}
};

const listen = (
  {lichess, token, player, id, rest, timeouts, after, readsChat, shown}: GameStreamRequest,
  tell: (news: GameNews) => void
): () => void => {
  const followed = store<FollowedGame, FollowedGameChange>({slice: {initial, reduce}});
  const lettingGo = new AbortController();

  const personAcross = (): Maybe<string> => followed.state.pairing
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

  const stands = (pairing: Pairing, standing: Standing): LineVerdict => {
    const {moves, ending, timeLeft, drawOfferedBy} = standing;
    followed.dispatch(followedGameChange.stood({standing}));
    // a game without a clock, or with days for a move, comes with times that say nothing
    const clockTimeLeft = maybe(pairing.clock).and(maybe(timeLeft))
      .mBind(([clock, left]) => unions.someCaseOf(clock, {wholeGame: (): TimeLeft => left}));
    tell({type: 'position', ...pairing, moves, ending, timeLeft: clockTimeLeft.orElse(undefined), drawOfferedBy});
    return has(ending) ? 'ends' : 'goes on';
  };

  const declined = (pairing: Pairing, by: Side): void => {
    followed.state.lastHeard
      .mBind(standing => maybe(standing.drawOfferedBy === pieces.otherSide(by) ? standing : undefined))
      .map(({moves}) => stands(pairing, {moves}));
  };

  const hears = (line: string): LineVerdict => {
    if (gameLines.isFirst(line)) return gameLines.firstIn(line, player).either(
      ({side, opponent, clock, ...standing}): LineVerdict => {
        followed.dispatch(followedGameChange.opened({pairing: {side, opponent, clock}}));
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
    const heard = followed.state.pairing.and(gameLines.nextIn(line))
      .map(([pairing, standing]) => stands(pairing, standing));
    followed.state.pairing.and(gameLines.decliningSide(line)).map(([pairing, by]) => declined(pairing, by));
    return heard.orElse('goes on');
  };

  const stream = openStream.listen<GameGone>(
    {address: `${lichess}/api/board/game/stream/${id}`, token, rest, timeouts, after, refusals: goneFor},
    {hears, behind: why => tell({type: 'fellBehind', why}), refused: tell}
  );
  return letsGo;
};

export const gameStream = {listen};
