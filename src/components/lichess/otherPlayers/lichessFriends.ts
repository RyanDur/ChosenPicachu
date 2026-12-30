import {asyncFailure, asyncResult, asyncSuccess, has, maybe, Maybe, not, nothing, Result, some} from '@ryandur/sand';
import * as schema from 'schemawax';
import {store} from '@components/store';
import {bodyLines, decoded, http, HTTPError, jsonText, errorsByStatus} from '@transport';
import {tokenHeader} from '../tokenHeader';
import {lichessIds} from '../lichessIds';
import {PlayerRequest} from '../playerRequest';
import {requestTimeouts} from '../requestQueue';
import {ReadFailure, readFailure} from '../readFailure';
import {PublicRequest} from './publicRequest';
import {Friend, writtenPlayer} from './writtenPlayer';

export type FriendList = {readonly friends: readonly Friend[]; readonly isWhole: boolean};

export type FriendListFailure = 'signInEnded' | 'busy' | 'silent' | 'notPermitted';

export type Presence = 'playing' | 'online' | 'offline';

export type FriendPresences = ReadonlyMap<string, Presence>;

export type FollowFailure =
  'signInEnded' | 'notPermitted' | 'busy' | 'tooManyLately' | 'listFull' | 'notAdded' | 'silent';

export type PresenceFailure = Exclude<ReadFailure, 'signInEnded'>;

type SignedInRequest = PlayerRequest & {readonly leaving: AbortSignal};

const played = schema.object({required: {lastMoveAt: schema.number}});

const around = schema.array(schema.object({
  required: {id: schema.string},
  optional: {online: schema.boolean, playing: schema.boolean}
}));

const presenceFailure = (error: HTTPError): PresenceFailure => {
  const why = readFailure.from(error);
  return why === 'signInEnded' ? 'silent' : why;
};

const friendListFailures: Partial<Record<HTTPError, FriendListFailure>> = {
  [HTTPError.UNAUTHORIZED]: 'signInEnded',
  [HTTPError.TOO_MANY_REQUESTS]: 'busy',
  // Lichess answers 403 when the player has not let this site read who they follow
  [HTTPError.FORBIDDEN]: 'notPermitted'
};

type PartialFailure = {readonly error: HTTPError; readonly arrived: readonly string[]};

const linesAt = (
  address: string, {lichessRequests, token, leaving}: SignedInRequest
): Result.Async<readonly string[], PartialFailure> => {
  const taken = store<readonly string[], string>({slice: {initial: [], reduce: (before, line) => [...before, line]}});
  const arrived = (): readonly string[] => taken.state.filter(line => has(line));
  return lichessRequests.ask(() => {
    const {signal, whileListening} = requestTimeouts.afterSilence(requestTimeouts.stayingMilliseconds, leaving);
    return http.body(address, {headers: {...tokenHeader.with(token), accept: 'application/x-ndjson'}, signal})
      .mBind(bodyLines.each(whileListening(taken.dispatch)));
  }).map(arrived).or(error => asyncFailure({error, arrived: arrived()}));
};

const friendIn = (line: string): Maybe<Friend> =>
  jsonText.readBy(writtenPlayer.shape)(line).map(writtenPlayer.read);

const friendsIn = (written: readonly string[]): readonly Friend[] =>
  written.flatMap(line => friendIn(line).map((friend): readonly Friend[] => [friend]).orElse([]));

const list = (request: SignedInRequest): Result.Async<FriendList, FriendListFailure> =>
  linesAt(`${request.lichess}/api/rel/following`, request)
    .map((written): FriendList => ({friends: friendsIn(written), isWhole: true}))
    .or(({error, arrived}) => {
      const friends = friendsIn(arrived);
      return has(friends)
        ? asyncSuccess<FriendList, FriendListFailure>({friends, isWhole: false})
        : asyncFailure<FriendListFailure, FriendList>(maybe(friendListFailures[error]).orElse('silent'));
    });

const lastPlayedWith = (
  {name, friend, ...request}: SignedInRequest & {readonly name: string; readonly friend: string}
): Result.Async<Maybe<number>, ReadFailure> => {
  const newest = new URLSearchParams({vs: friend, max: '1', moves: 'false', tags: 'false'}).toString();
  return linesAt(`${request.lichess}/api/games/user/${name}?${newest}`, request)
    .or(({error}) => asyncFailure<ReadFailure, readonly string[]>(readFailure.from(error)))
    .mBind(([game]) => not(has(game))
      ? asyncSuccess<Maybe<number>, ReadFailure>(nothing())
      : jsonText.readBy(played)(game).map(({lastMoveAt}) => asyncSuccess<Maybe<number>, ReadFailure>(some(lastMoveAt)))
        .orElse(asyncFailure('unreadable')));
};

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

const follow = (
  {lichessRequests, lichess, token, name}: PlayerRequest & {readonly name: string}
): Result.Async<void, FollowFailure> => {
  const asThePlayer = () => ({
    headers: tokenHeader.with(token), signal: requestTimeouts.after(requestTimeouts.stayingMilliseconds)
  });
  // Lichess answers ok when the other player has blocked this one or takes no followers, and follows nobody
  const isFollowed = (): Result.Async<void, FollowFailure> => lichessRequests
    .ask(() => http.get<unknown>(`${lichess}/api/user/${name}?profile=false`, asThePlayer()))
    .mBind(decoded.by(theirs))
    .or(() => asyncFailure<FollowFailure, schema.Output<typeof theirs>>('silent'))
    .mBind(({following}) => following
      ? asyncSuccess<void, FollowFailure>(undefined)
      : asyncFailure<FollowFailure, void>('notAdded'));
  return lichessRequests
    .ask(() => http.postFormForAnswer(`${lichess}/api/rel/follow/${name}`, {}, asThePlayer()).mBind(limitOn))
    .or(error => asyncFailure<FollowFailure, Maybe<FollowFailure>>(lichessRequests.isResting()
      ? 'busy'
      : maybe(followFailures[error]).orElse('silent')))
    .mBind(limit => limit.either(why => asyncFailure<FollowFailure, void>(why), isFollowed));
};

const presenceIn = (
  {online = false, playing = false}: {readonly online?: boolean; readonly playing?: boolean}
): Presence => {
  if (playing) return 'playing';
  return online ? 'online' : 'offline';
};

const see = (
  {lichessRequests, lichess, names, leaving}: PublicRequest & {readonly names: readonly string[]}
): Result.Async<FriendPresences, PresenceFailure> => {
  const everyone = new URLSearchParams({ids: names.map(lichessIds.of).join()}).toString();
  return lichessRequests.ask(() => http.get<unknown>(
    `${lichess}/api/users/status?${everyone}`,
    {signal: requestTimeouts.after(requestTimeouts.stayingMilliseconds, leaving)}
  ))
    .mBind(decoded.by(around))
    .map((answered): FriendPresences => new Map(names.flatMap(name =>
      maybe(answered.find(({id}) => id === lichessIds.of(name)))
        .map((friend): readonly (readonly [string, Presence])[] => [[name, presenceIn(friend)]]).orElse([]))))
    .or(error => asyncFailure<PresenceFailure, FriendPresences>(presenceFailure(error)));
};

export const lichessFriends = {list, lastPlayedWith, see, follow};
