import {asyncFailure, maybe, Result} from '@ryandur/sand';
import * as schema from 'schemawax';
import {decoded, http, HTTPError} from '@transport';
import {Move} from '@components/chess';
import {Side} from '@components/chess/pieces';
import {Clock} from '@components/chess/clock';
import {tokenHeader} from './tokenHeader';
import {lichessClock} from './clocks';
import {GameRequest, PlayerRequest} from './playerRequest';
import {requestTimeouts, Asker} from './requestQueue';
import {uciMoves} from './uciMoves';

type ComputerGameRequest = PlayerRequest & {
  readonly level: number;
  readonly side: Side;
  readonly clock?: Clock;
};

type MoveRequest = GameRequest & {readonly move: Move};

type ChatLineRequest = GameRequest & {readonly words: string};

type QueuedGameRequest = Omit<GameRequest, 'lichessRequests'> & {readonly ask: Asker};

type PostOptions = {readonly fields?: Record<string, string>; readonly waitMilliseconds?: number};

export type StartedGame = {readonly id: string; readonly side: Side};

type GameFailure = 'signedOut' | 'signInEnded' | 'busy' | 'silent' | 'refused';

export type StartFailure = GameFailure;

export type GameActionFailure = GameFailure;

const given = schema.object({required: {id: schema.string}});

const reasons: Partial<Record<HTTPError, StartFailure>> = {
  [HTTPError.UNAUTHORIZED]: 'signInEnded',
  [HTTPError.TOO_MANY_REQUESTS]: 'busy',
  [HTTPError.NETWORK_ERROR]: 'silent'
};

const startAgainstComputer = (
  {lichessRequests, lichess, token, level, side, clock}: ComputerGameRequest
): Result.Async<StartedGame, StartFailure> =>
  lichessRequests.ask(() => http.postForm<unknown>(
    `${lichess}/api/challenge/ai`,
    {level: String(level), color: side, ...lichessClock.fields(clock)},
    {headers: tokenHeader.with(token), signal: requestTimeouts.after(requestTimeouts.stayingMilliseconds)}
  ))
    .mBind(decoded.by(given))
    .map(({id}): StartedGame => ({id, side}))
    .or(error => asyncFailure(maybe(reasons[error]).orElse('refused')));

const actionFailures: Partial<Record<HTTPError, GameActionFailure>> = {
  [HTTPError.UNAUTHORIZED]: 'signInEnded',
  [HTTPError.TOO_MANY_REQUESTS]: 'busy',
  [HTTPError.BAD_REQUEST]: 'refused',
  [HTTPError.FORBIDDEN]: 'refused',
  [HTTPError.NOT_FOUND]: 'refused'
};

const tellsGame = (
  {ask, lichess, token, id}: QueuedGameRequest, what: string,
  {fields = {}, waitMilliseconds = requestTimeouts.stayingMilliseconds}: PostOptions = {}
): Result.Async<void, GameActionFailure> =>
  ask(() => http.postForm<unknown>(
    `${lichess}/api/board/game/${id}/${what}`,
    fields,
    {headers: tokenHeader.with(token), signal: requestTimeouts.after(waitMilliseconds)}
  ))
    .map((): void => undefined)
    .or(error => asyncFailure(maybe(actionFailures[error]).orElse('silent')));

const cutsIn = ({lichessRequests, ...game}: GameRequest, what: string): Result.Async<void, GameActionFailure> =>
  tellsGame({...game, ask: request => lichessRequests.cutIn(request)}, what);

const play = ({move, ...game}: MoveRequest): Result.Async<void, GameActionFailure> =>
  cutsIn(game, `move/${uciMoves.written(move)}`);

const resign = (game: GameRequest): Result.Async<void, GameActionFailure> => cutsIn(game, 'resign');

const agreesToDraw = (game: GameRequest): Result.Async<void, GameActionFailure> => cutsIn(game, 'draw/yes');

const declinesDraw = (game: GameRequest): Result.Async<void, GameActionFailure> => cutsIn(game, 'draw/no');

const say = ({words, lichessRequests, ...game}: ChatLineRequest): Result.Async<void, GameActionFailure> => tellsGame(
  {...game, ask: request => lichessRequests.ask(request)}, 'chat',
  {fields: {room: 'player', text: words}, waitMilliseconds: requestTimeouts.chatLineMilliseconds}
);

export const onlineGame = {startAgainstComputer, play, resign, agreesToDraw, declinesDraw, say};
