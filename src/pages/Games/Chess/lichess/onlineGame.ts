import {asyncFailure, maybe, Result} from '@ryandur/sand';
import * as schema from 'schemawax';
import {decoded, http, HTTPError} from '@transport';
import {Move, Side} from '../model';
import {Clock} from '../clock';
import {bearing} from './bearing';
import {lichessClock} from './lichessClock';
import {patience} from './patience';
import {Ask, Requests} from './requests';
import {uciMoves} from './uciMoves';

type AsThePlayer = {
  readonly lichessRequests: Requests;
  readonly lichess: string;
  readonly token: string;
};

type Asked = AsThePlayer & {
  readonly level: number;
  readonly side: Side;
  readonly clock?: Clock;
};

type OfTheGame = AsThePlayer & {readonly id: string};

type Moving = OfTheGame & {readonly move: Move};

type Talking = OfTheGame & {readonly words: string};

type Telling = Omit<OfTheGame, 'lichessRequests'> & {readonly ask: Ask};

type ToldWith = {readonly fields?: Record<string, string>; readonly waits?: number};

export type StartedGame = {readonly id: string; readonly side: Side};

type WhyNotDone = 'signedOut' | 'signInEnded' | 'busy' | 'silent' | 'refused';

export type WhyNotStarted = WhyNotDone;

export type WhyNotTaken = WhyNotDone;

const given = schema.object({required: {id: schema.string}});

const reasons: Partial<Record<HTTPError, WhyNotStarted>> = {
  [HTTPError.UNAUTHORIZED]: 'signInEnded',
  [HTTPError.TOO_MANY_REQUESTS]: 'busy',
  [HTTPError.NETWORK_ERROR]: 'silent'
};

const startAgainstTheComputer = (
  {lichessRequests, lichess, token, level, side, clock}: Asked
): Result.Async<StartedGame, WhyNotStarted> =>
  lichessRequests.ask(() => http.postForm<unknown>(
    `${lichess}/api/challenge/ai`,
    {level: String(level), color: side, ...lichessClock.fields(clock)},
    {...bearing(token), signal: patience.runsOutAfter(patience.whenStaying)}
  ))
    .mBind(decoded.by(given))
    .map(({id}): StartedGame => ({id, side}))
    .or(error => asyncFailure(maybe(reasons[error]).orElse('refused')));

const reasonsNotTaken: Partial<Record<HTTPError, WhyNotTaken>> = {
  [HTTPError.UNAUTHORIZED]: 'signInEnded',
  [HTTPError.TOO_MANY_REQUESTS]: 'busy',
  [HTTPError.BAD_REQUEST]: 'refused',
  [HTTPError.FORBIDDEN]: 'refused',
  [HTTPError.NOT_FOUND]: 'refused'
};

const tellsTheGame = (
  {ask, lichess, token, id}: Telling, what: string,
  {fields = {}, waits = patience.whenStaying}: ToldWith = {}
): Result.Async<void, WhyNotTaken> =>
  ask(() => http.postForm<unknown>(
    `${lichess}/api/board/game/${id}/${what}`,
    fields,
    {...bearing(token), signal: patience.runsOutAfter(waits)}
  ))
    .map((): void => undefined)
    .or(error => asyncFailure(maybe(reasonsNotTaken[error]).orElse('silent')));

const cutsIn = ({lichessRequests, ...game}: OfTheGame, what: string): Result.Async<void, WhyNotTaken> =>
  tellsTheGame({...game, ask: lichessRequests.cutIn}, what);

const play = ({move, ...asked}: Moving): Result.Async<void, WhyNotTaken> =>
  cutsIn(asked, `move/${uciMoves.written(move)}`);

const resign = (asked: OfTheGame): Result.Async<void, WhyNotTaken> => cutsIn(asked, 'resign');

const agreesToADraw = (asked: OfTheGame): Result.Async<void, WhyNotTaken> => cutsIn(asked, 'draw/yes');

const declinesADraw = (asked: OfTheGame): Result.Async<void, WhyNotTaken> => cutsIn(asked, 'draw/no');

// a move waits for a line's answer, and the player's clock may be running
const say = ({words, lichessRequests, ...game}: Talking): Result.Async<void, WhyNotTaken> => tellsTheGame(
  {...game, ask: lichessRequests.ask}, 'chat',
  {fields: {room: 'player', text: words}, waits: patience.whenTalking}
);

export const onlineGame = {startAgainstTheComputer, play, resign, agreesToADraw, declinesADraw, say};
