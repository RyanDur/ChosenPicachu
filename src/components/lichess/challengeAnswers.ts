import {asyncFailure, maybe, Result} from '@ryandur/sand';
import {http, HTTPError} from '@transport';
import {bearing} from './bearing';
import {patience} from './patience';
import {Requests} from './requests';

export type WhyNotAnswered = 'signedOut' | 'signInEnded' | 'busy' | 'silent' | 'gone';

// Lichess's own names for three of its reasons
export type DeclineReason = 'later' | 'tooFast' | 'tooSlow';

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

const decline = ({reason, ...asked}: Asked & {readonly reason?: DeclineReason}): Result.Async<void, WhyNotAnswered> =>
  answers(asked, 'decline', maybe(reason).map((given): Record<string, string> => ({reason: given})).orElse({}));

export const challengeAnswers = {accept, decline};
