import {asyncFailure, asyncSuccess, has, maybe, Maybe, Result} from '@ryandur/sand';
import * as schema from 'schemawax';
import {store} from '@components/store';
import {unions} from '@components/unions';
import {bodyLines, decoded, http, HTTPError, jsonText} from '@transport';
import {PlayersTimeLeft} from '@components/chess/clock';
import {fen, Position} from '@components/chess';
import {ToldEnding} from '@components/chess/endings';
import {tokenHeader} from '../tokenHeader';
import {missingGamesReasons, MissingGamesReason, GameListFailure} from './missingGamesReasons';
import {lichessClock} from '../clocks';
import {Opponent, pairing, Pairing} from '../pairing';
import {PlayerRequest} from '../playerRequest';
import {requestTimeouts} from '../requestQueue';
import {reportedEnding} from '../reportedEnding';

export type LichessGame = Pairing & {readonly id: string; readonly position: Position};

export type OngoingGame = LichessGame & {readonly playersTimeLeft?: PlayersTimeLeft};

export type FinishedGame = LichessGame & {readonly ending: ToldEnding; readonly lastPlayed: number};

export type GameList = {readonly going: readonly OngoingGame[]} & (
  | {readonly type: 'all'; readonly finished: readonly FinishedGame[]; readonly hidden: readonly string[]}
  | {readonly type: 'onlyGoing'; readonly finished: readonly []; readonly why: MissingGamesReason}
);

type OngoingGames = {readonly going: readonly OngoingGame[]; readonly hidden: readonly string[]};

type GameListRequest = PlayerRequest & {readonly name: string; readonly leaving: AbortSignal};

const newest = '50';

const side = schema.literalUnion('white', 'black');

const standardChess = schema.literal('standard');

const playingNow = schema.object({required: {nowPlaying: schema.array(schema.unknown)}});

const goingNow = schema.object({
  required: {
    gameId: schema.string,
    color: side,
    fen: schema.string,
    speed: schema.string,
    variant: schema.object({required: {key: standardChess}}),
    opponent: schema.object({
      required: {id: schema.nullable(schema.string), username: schema.string}, optional: {ai: schema.number}
    })
  },
  optional: {secondsLeft: schema.number}
});

const finishedSeat = schema.object({optional: {
  aiLevel: schema.number,
  user: schema.object({required: {id: schema.string, name: schema.string}})
}}).andThen(({aiLevel, user}) => ({aiLevel, ...user}));

const over = schema.object({
  required: {
    id: schema.string,
    variant: standardChess,
    status: schema.string,
    lastMoveAt: schema.number,
    lastFen: schema.string,
    moves: schema.string,
    source: schema.nullable(schema.string),
    players: schema.object({required: {white: finishedSeat, black: finishedSeat}})
  },
  optional: {winner: side, ...lichessClock.finished}
});

const reasons: Partial<Record<HTTPError, GameListFailure>> = {
  [HTTPError.UNAUTHORIZED]: 'signInEnded',
  [HTTPError.TOO_MANY_REQUESTS]: 'busy'
};

const readable = <T>(read: readonly Maybe<T>[]): readonly T[] =>
  read.flatMap(found => found.map((game): readonly T[] => [game]).orElse([]));

const timeLeftAt = (speed: string, secondsLeft?: number): PlayersTimeLeft | undefined => maybe(secondsLeft)
  .map((seconds): PlayersTimeLeft => ({per: speed === 'correspondence' ? 'move' : 'game', seconds})).orElse(undefined);

type WrittenOpponent = {readonly id: string | null; readonly username: string; readonly ai?: number};

// Lichess writes a person's title before their name in this list, and only here
const opponentFrom = ({id, username, ai}: WrittenOpponent): Opponent =>
  pairing.opponentIn({aiLevel: ai, id: maybe(id).orElse(''), name: username.slice(username.lastIndexOf(' ') + 1)});

const goingIn = (written: unknown): Maybe<OngoingGame> =>
  maybe(goingNow.decode(written))
    .mBind(({gameId: id, color, opponent, fen: stands, speed, secondsLeft}) =>
      fen.readFrom(stands).map((position): OngoingGame => ({
        id, side: color, opponent: opponentFrom(opponent), position,
        playersTimeLeft: timeLeftAt(speed, secondsLeft)
      })));

// Lichess sends a blindfold player this empty board, with no side to move, in place of where the game stands
const hiddenBoard = '8/8/8/8/8/8/8/8';

const hiddenIn = (written: unknown): Maybe<string> => maybe(goingNow.decode(written))
  .mBind(({gameId, fen: stands}) => maybe(stands === hiddenBoard ? gameId : undefined));

// Lichess numbers the move in every `lastFen` as the first, so the moves themselves are counted
const endedAt = (lastFen: string, moves: string): Maybe<Position> => fen.readFrom(lastFen)
  .map((position): Position => ({...position, movesPlayed: moves.split(' ').filter(move => has(move)).length}));

const staysListed = (opponent: Opponent, source: string | null): boolean => unions.caseOf(opponent, {
  computer: (): boolean => true,
  person: (): boolean => source === 'friend'
});

const finishedIn = (line: string, player: string): Maybe<FinishedGame> =>
  jsonText.readBy(over)(line).mBind(({
    id, players, source, status, winner, lastMoveAt: lastPlayed, lastFen, moves, ...timed
  }) =>
    pairing.sittingIn(players, player)
      .mBind(playing => maybe(staysListed(playing.opponent, source) ? playing : undefined))
      .and(endedAt(lastFen, moves)).mBind(([playing, position]) =>
        maybe(reportedEnding.from({status, winner, toMove: position.turn}))
          .map((ending): FinishedGame => ({
            id, ...playing, clock: lichessClock.ofAFinishedGame(timed).orElse(undefined), position, ending, lastPlayed
          }))));

const ongoingGames = (
  {lichessRequests, lichess, token, leaving}: GameListRequest
): Result.Async<OngoingGames, HTTPError> =>
  lichessRequests.ask(() => http.get<unknown>(
    `${lichess}/api/account/playing?nb=${newest}`,
    {...tokenHeader.with(token), signal: requestTimeouts.onLeaving(requestTimeouts.whenStaying, leaving)}
  ))
    .mBind(decoded.by(playingNow))
    .map(({nowPlaying}): OngoingGames =>
      ({going: readable(nowPlaying.map(goingIn)), hidden: readable(nowPlaying.map(hiddenIn))}));

const finishedOnes = new URLSearchParams({
  max: newest,
  // Lichess sends only the newest games asked for, and rated ones would crowd out the casual ones
  rated: 'false',
  perfType: 'ultraBullet,bullet,blitz,rapid,classical,correspondence',
  lastFen: 'true',
  moves: 'true',
  tags: 'false'
}).toString();

const finished = (
  {lichessRequests, lichess, token, name, leaving}: GameListRequest
): Result.Async<readonly FinishedGame[], HTTPError> => {
  const taken = store<readonly string[], string>({slice: {initial: [], reduce: (before, line) => [...before, line]}});
  const {headers} = tokenHeader.with(token);
  return lichessRequests.ask(() => http.body(`${lichess}/api/games/user/${name}?${finishedOnes}`, {
    headers: {...headers, accept: 'application/x-ndjson'},
    signal: requestTimeouts.onLeaving(requestTimeouts.whenStaying, leaving)
  }).mBind(bodyLines.each(taken.dispatch))).map(() => readable(taken.state.map(line => finishedIn(line, name))));
};

// a game that ends between the two requests is in both answers
const notIn = (ended: readonly FinishedGame[], {going, hidden}: OngoingGames): OngoingGames => {
  const isGoing = (id: string): boolean => ended.every(over => over.id !== id);
  return {going: going.filter(({id}) => isGoing(id)), hidden: hidden.filter(isGoing)};
};

const gameListFailure = (error: HTTPError): GameListFailure => maybe(reasons[error]).orElse('silent');

const onlyGoing = (going: readonly OngoingGame[], reason: GameListFailure): Result.Async<GameList, GameListFailure> =>
  missingGamesReasons[reason]
    .map(why => asyncSuccess<GameList, GameListFailure>({type: 'onlyGoing', going, finished: [], why}))
    .orElse(asyncFailure(reason));

const list = (request: GameListRequest): Result.Async<GameList, GameListFailure> =>
  ongoingGames(request)
    .or(error => asyncFailure(gameListFailure(error)))
    .mBind(underWay => finished(request)
      .map((ended): GameList => ({type: 'all', ...notIn(ended, underWay), finished: ended}))
      .or(error => onlyGoing(underWay.going, gameListFailure(error))));

export const lichessGames = {list};
