import {asyncFailure, maybe, Result} from '@ryandur/sand';
import * as schema from 'schemawax';
import {decoded, http, HTTPError} from '@transport';
import {Move, Side} from '../model';
import {bearing} from './bearing';
import {patience} from './patience';
import {Requests} from './requests';
import {uciMoves} from './uciMoves';

type AsThePlayer = {
  readonly lichessRequests: Requests;
  readonly lichess: string;
  readonly token: string;
};

type Asked = AsThePlayer & {
  readonly level: number;
  readonly side: Side;
};

type Moving = AsThePlayer & {readonly id: string; readonly move: Move};

export type StartedGame = {readonly id: string; readonly side: Side};

export type WhyNotStarted = 'signedOut' | 'signInEnded' | 'busy' | 'silent' | 'refused';

export type WhyNotPlayed = 'signedOut' | 'signInEnded' | 'busy' | 'silent' | 'refused';

const given = schema.object({required: {id: schema.string}});

const reasons: Partial<Record<HTTPError, WhyNotStarted>> = {
  [HTTPError.UNAUTHORIZED]: 'signInEnded',
  [HTTPError.TOO_MANY_REQUESTS]: 'busy',
  [HTTPError.NETWORK_ERROR]: 'silent'
};

const start = ({lichessRequests, lichess, token, level, side}: Asked): Result.Async<StartedGame, WhyNotStarted> =>
  lichessRequests.ask(() => http.postForm<unknown>(
    `${lichess}/api/challenge/ai`,
    {level: String(level), color: side},
    {...bearing(token), signal: patience.runsOutAfter(patience.whenStaying)}
  ))
    .mBind(decoded.by(given))
    .map(({id}): StartedGame => ({id, side}))
    .or(error => asyncFailure(maybe(reasons[error]).orElse('refused')));

// a server in trouble may have played the move, so only an answer about the move refuses it
const reasonsNotPlayed: Partial<Record<HTTPError, WhyNotPlayed>> = {
  [HTTPError.UNAUTHORIZED]: 'signInEnded',
  [HTTPError.TOO_MANY_REQUESTS]: 'busy',
  [HTTPError.BAD_REQUEST]: 'refused',
  [HTTPError.FORBIDDEN]: 'refused',
  [HTTPError.NOT_FOUND]: 'refused'
};

const play = ({lichessRequests, lichess, token, id, move}: Moving): Result.Async<void, WhyNotPlayed> =>
  lichessRequests.ask(() => http.postForm<unknown>(
    `${lichess}/api/board/game/${id}/move/${uciMoves.written(move)}`,
    {},
    {...bearing(token), signal: patience.runsOutAfter(patience.whenStaying)}
  ))
    .map((): void => undefined)
    .or(error => asyncFailure(maybe(reasonsNotPlayed[error]).orElse('silent')));

export const computerGame = {start, play};
