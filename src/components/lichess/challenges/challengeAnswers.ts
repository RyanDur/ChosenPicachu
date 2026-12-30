import {asyncFailure, maybe, Result} from '@ryandur/sand';
import {http, HTTPError} from '@transport';
import {bearing} from '../bearing';
import {ChallengeRequest} from '../playerRequest';
import {patience} from '../requestQueue';

export type AnswerFailure = 'signedOut' | 'signInEnded' | 'busy' | 'silent' | 'gone';

// Lichess's own names for three of its reasons
export type DeclineReason = 'later' | 'tooFast' | 'tooSlow';

const reasons: Partial<Record<HTTPError, AnswerFailure>> = {
  [HTTPError.UNAUTHORIZED]: 'signInEnded',
  [HTTPError.TOO_MANY_REQUESTS]: 'busy',
  [HTTPError.BAD_REQUEST]: 'gone',
  [HTTPError.NOT_FOUND]: 'gone'
};

const answers = (
  {lichessRequests, lichess, token, id}: ChallengeRequest, answer: string, fields: Record<string, string> = {}
): Result.Async<void, AnswerFailure> =>
  lichessRequests.ask(() => http.postForm<unknown>(
    `${lichess}/api/challenge/${id}/${answer}`,
    fields,
    {...bearing(token), signal: patience.runsOutAfter(patience.whenStaying)}
  ))
    .map((): void => undefined)
    .or(error => asyncFailure(maybe(reasons[error]).orElse('silent')));

const accept = (request: ChallengeRequest): Result.Async<void, AnswerFailure> => answers(request, 'accept');

const decline = (
  {reason, ...request}: ChallengeRequest & {readonly reason?: DeclineReason}
): Result.Async<void, AnswerFailure> =>
  answers(request, 'decline', maybe(reason).map((given): Record<string, string> => ({reason: given})).orElse({}));

export const challengeAnswers = {accept, decline};
