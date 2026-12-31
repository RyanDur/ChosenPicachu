import {asyncFailure, asyncResult, asyncSuccess, maybe, Maybe, nothing, Result, some} from '@ryandur/sand';
import * as schema from 'schemawax';
import {decoded, errorsByStatus, http, HTTPError} from '@transport';
import {tokenHeader} from '../tokenHeader';
import {PlayerRequest} from '../playerRequest';
import {waitLengths} from '../requestQueue';

export type FollowFailure =
  'signInEnded' | 'notPermitted' | 'busy' | 'tooManyLately' | 'listFull' | 'notAdded' | 'silent';

const theirs = schema.object({required: {following: schema.boolean}});

const followFailures: Partial<Record<HTTPError, FollowFailure>> = {
  [HTTPError.UNAUTHORIZED]: 'signInEnded',
  [HTTPError.FORBIDDEN]: 'notPermitted',
  [HTTPError.NOT_FOUND]: 'notAdded'
};

// lila's own limits on following answer 429 with these words, and a minute's rest lifts neither: 150 follows in
// 72 hours (rateLimitedMsg, modules/web/src/main/ResponseBuilder.scala:26, which this route says only for limit.follow,
// app/controllers/Relation.scala:45), and a list already 400 long (MsgPreset.maxFollow,
// modules/msg/src/main/MsgPreset.scala:15, at app/controllers/Relation.scala:53-57)
const followLimits: readonly (readonly [string, FollowFailure])[] = [
  ['Too many requests. Try again later.', 'tooManyLately'],
  ['Follow limit reached!', 'listFull']
];

const followLimitIn = (said: string): Maybe<FollowFailure> =>
  maybe(followLimits.find(([words]) => said.includes(words))).map(([, why]) => why);

const limitOn = (answer: Response): Result.Async<Maybe<FollowFailure>, HTTPError> => {
  if (answer.ok) return asyncSuccess(nothing());
  if (answer.status !== 429) return asyncFailure(maybe(errorsByStatus[answer.status]).orElse(HTTPError.UNKNOWN));
  return asyncResult(answer.text()).or(() => asyncFailure<HTTPError, string>(HTTPError.NETWORK_ERROR))
    .mBind(said => followLimitIn(said)
      .map(why => asyncSuccess<Maybe<FollowFailure>, HTTPError>(some(why)))
      .orElse(asyncFailure(HTTPError.TOO_MANY_REQUESTS)));
};

const send = (
  {lichessRequests, timeouts, lichess, token, name}: PlayerRequest & {readonly name: string}
): Result.Async<void, FollowFailure> => {
  const asPlayer = () => ({
    headers: tokenHeader.with(token), signal: timeouts.signalAfter(waitLengths.answerMilliseconds)
  });
  // Lichess answers ok when the other player has blocked this one or takes no followers, and follows nobody
  const isFollowed = (): Result.Async<void, FollowFailure> => lichessRequests
    .ask(() => http.get<unknown>(`${lichess}/api/user/${name}?profile=false`, asPlayer()))
    .mBind(decoded.by(theirs))
    .or(() => asyncFailure<FollowFailure, schema.Output<typeof theirs>>('silent'))
    .mBind(({following}) => following
      ? asyncSuccess<void, FollowFailure>(undefined)
      : asyncFailure<FollowFailure, void>('notAdded'));
  return lichessRequests
    .ask(() => http.postFormForAnswer(`${lichess}/api/rel/follow/${name}`, {}, asPlayer()).mBind(limitOn))
    .or(error => asyncFailure<FollowFailure, Maybe<FollowFailure>>(lichessRequests.isResting()
      ? 'busy'
      : maybe(followFailures[error]).orElse('silent')))
    .mBind(limit => limit.either(why => asyncFailure<FollowFailure, void>(why), isFollowed));
};

export const lichessFollows = {send};
