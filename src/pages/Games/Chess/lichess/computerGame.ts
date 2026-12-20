import {asyncFailure, maybe, Result} from '@ryandur/sand';
import * as schema from 'schemawax';
import {decoded, http, HTTPError} from '@transport';
import {Side} from '../model';
import {bearing} from './bearing';
import {patience} from './patience';
import {Requests} from './requests';

type Asked = {
  readonly lichessRequests: Requests;
  readonly lichess: string;
  readonly token: string;
  readonly level: number;
  readonly side: Side;
};

export type StartedGame = {readonly id: string; readonly side: Side};

export type WhyNotStarted = 'signedOut' | 'signInEnded' | 'busy' | 'silent' | 'refused';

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

export const computerGame = {start};
