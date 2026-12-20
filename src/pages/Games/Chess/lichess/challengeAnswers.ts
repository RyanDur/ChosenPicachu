import {asyncFailure, maybe, Result} from '@ryandur/sand';
import {http, HTTPError} from '@transport';
import {bearing} from './bearing';
import {patience} from './patience';
import {Requests} from './requests';

export type WhyNotAnswered = 'signedOut' | 'signInEnded' | 'busy' | 'silent' | 'gone';

type Asked = {
  readonly lichessRequests: Requests;
  readonly lichess: string;
  readonly token: string;
  readonly id: string;
};

const reasons: Partial<Record<HTTPError, WhyNotAnswered>> = {
  [HTTPError.UNAUTHORIZED]: 'signInEnded',
  [HTTPError.TOO_MANY_REQUESTS]: 'busy',
  [HTTPError.BAD_REQUEST]: 'gone',
  [HTTPError.NOT_FOUND]: 'gone'
};

const answers = (
  {lichessRequests, lichess, token, id}: Asked, answer: string, fields: Record<string, string> = {}
): Result.Async<void, WhyNotAnswered> =>
  lichessRequests.ask(() => http.postForm<unknown>(
    `${lichess}/api/challenge/${id}/${answer}`,
    fields,
    {...bearing(token), signal: patience.runsOutAfter(patience.whenStaying)}
  ))
    .map((): void => undefined)
    .or(error => asyncFailure(maybe(reasons[error]).orElse('silent')));

const accept = (asked: Asked): Result.Async<void, WhyNotAnswered> => answers(asked, 'accept');

const decline = (asked: Asked): Result.Async<void, WhyNotAnswered> => answers(asked, 'decline');

export const challengeAnswers = {accept, decline};
