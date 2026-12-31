import {asyncFailure, maybe, Result} from '@ryandur/sand';
import {http, HTTPError} from '@transport';
import {tokenHeader} from '../tokenHeader';
import {ChallengeRequest} from '../playerRequest';
import {waitLengths} from '../requestQueue';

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
  {lichessRequests, timeouts, lichess, token, id}: ChallengeRequest, answer: string, fields: Record<string, string> = {}
): Result.Async<void, AnswerFailure> =>
  lichessRequests.ask(() => http.postForm<unknown>(
    `${lichess}/api/challenge/${id}/${answer}`,
    fields,
    {headers: tokenHeader.with(token), signal: timeouts.signalAfter(waitLengths.answerMilliseconds)}
  ))
    .map((): void => undefined)
    .or(error => asyncFailure(maybe(reasons[error]).orElse('silent')));

const accept = (request: ChallengeRequest): Result.Async<void, AnswerFailure> => answers(request, 'accept');

const decline = (
  {reason, ...request}: ChallengeRequest & {readonly reason?: DeclineReason}
): Result.Async<void, AnswerFailure> =>
  answers(request, 'decline', maybe(reason).map((given): Record<string, string> => ({reason: given})).orElse({}));

export const challengeAnswers = {accept, decline};
