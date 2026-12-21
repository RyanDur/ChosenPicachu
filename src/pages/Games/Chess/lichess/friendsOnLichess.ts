import {asyncFailure, asyncSuccess, has, maybe, Maybe, not, nothing, Result, some} from '@ryandur/sand';
import * as schema from 'schemawax';
import {store} from '@components/store';
import {decoded, http, HTTPError} from '@transport';
import {keptJson} from '../keptJson';
import {bearing} from './bearing';
import {lichessIds} from './lichessIds';
import {patience} from './patience';
import {Requests} from './requests';
import {WhyNotKnown, whyNotKnown} from './whyNotKnown';
import {Friend, writtenPlayer} from './writtenPlayer';

export type FriendsListed = {readonly friends: readonly Friend[]; readonly isWhole: boolean};

export type WhyNoFriends = 'signInEnded' | 'busy' | 'silent' | 'notPermitted';

export type Now = 'playing' | 'online' | 'offline';

export type NowByName = ReadonlyMap<string, Now>;

export type WhyNotFollowed = 'signInEnded' | 'notPermitted' | 'busy' | 'notNow' | 'notAdded' | 'silent';

export type WhyNotSeen = Exclude<WhyNotKnown, 'signInEnded'>;

type AskedByAnyone = {
  readonly lichessRequests: Requests;
  readonly lichess: string;
  readonly leaving: AbortSignal;
};

type Asked = AskedByAnyone & {readonly token: string};

const played = schema.object({required: {lastMoveAt: schema.number}});

const around = schema.array(schema.object({
  required: {id: schema.string},
  optional: {online: schema.boolean, playing: schema.boolean}
}));

const whyNotSeen: Partial<Record<HTTPError, WhyNotSeen>> = {
  [HTTPError.TOO_MANY_REQUESTS]: 'busy',
  [HTTPError.CANNOT_DECODE]: 'unreadable',
  [HTTPError.JSON_BODY_ERROR]: 'unreadable'
};

const whyNoFriends: Partial<Record<HTTPError, WhyNoFriends>> = {
  [HTTPError.UNAUTHORIZED]: 'signInEnded',
  [HTTPError.TOO_MANY_REQUESTS]: 'busy',
  // Lichess answers 403 when the player has not let this site read who they follow
  [HTTPError.FORBIDDEN]: 'notPermitted'
};

type CutShort = {readonly error: HTTPError; readonly arrived: readonly string[]};

const linesAt = (
  address: string, {lichessRequests, token, leaving}: Asked
): Result.Async<readonly string[], CutShort> => {
  const lines = store<readonly string[], string>({slice: {initial: [], reduce: (heard, line) => [...heard, line]}});
  const arrived = (): readonly string[] => lines.state.filter(line => has(line));
  const {headers} = bearing(token);
  return lichessRequests.ask(() => {
    const {signal, heard} = patience.runsOutInSilence(patience.whenStaying, leaving);
    return http.lines(address, line => {
      heard();
      lines.dispatch(line);
    }, {headers: {...headers, accept: 'application/x-ndjson'}, signal});
  }).map(arrived).or(error => asyncFailure({error, arrived: arrived()}));
};

const friendIn = (line: string): Maybe<Friend> =>
  keptJson.readBy(writtenPlayer.shape)(line).map(writtenPlayer.read);

const friendsIn = (lines: readonly string[]): readonly Friend[] =>
  lines.flatMap(line => friendIn(line).map((friend): readonly Friend[] => [friend]).orElse([]));

const list = (asked: Asked): Result.Async<FriendsListed, WhyNoFriends> =>
  linesAt(`${asked.lichess}/api/rel/following`, asked)
    .map((lines): FriendsListed => ({friends: friendsIn(lines), isWhole: true}))
    .or(({error, arrived}) => {
      const friends = friendsIn(arrived);
      return has(friends)
        ? asyncSuccess<FriendsListed, WhyNoFriends>({friends, isWhole: false})
        : asyncFailure<WhyNoFriends, FriendsListed>(maybe(whyNoFriends[error]).orElse('silent'));
    });

const lastPlayedWith = (
  {name, friend, ...asked}: Asked & {readonly name: string; readonly friend: string}
): Result.Async<Maybe<number>, WhyNotKnown> => {
  const newest = new URLSearchParams({vs: friend, max: '1', moves: 'false', tags: 'false'}).toString();
  return linesAt(`${asked.lichess}/api/games/user/${name}?${newest}`, asked)
    .or(({error}) => asyncFailure<WhyNotKnown, readonly string[]>(whyNotKnown.from(error)))
    .mBind(([game]) => not(has(game))
      ? asyncSuccess<Maybe<number>, WhyNotKnown>(nothing())
      : keptJson.readBy(played)(game).map(({lastMoveAt}) => asyncSuccess<Maybe<number>, WhyNotKnown>(some(lastMoveAt)))
        .orElse(asyncFailure('unreadable')));
};

const theirs = schema.object({required: {following: schema.boolean}});

// Lichess also answers 429 when it has had 150 of these in three days, or the player's list is full
const whyNotFollowed: Partial<Record<HTTPError, WhyNotFollowed>> = {
  [HTTPError.UNAUTHORIZED]: 'signInEnded',
  [HTTPError.FORBIDDEN]: 'notPermitted',
  [HTTPError.NOT_FOUND]: 'notAdded',
  [HTTPError.TOO_MANY_REQUESTS]: 'notNow'
};

const follow = (
  {lichessRequests, lichess, token, name}: Omit<Asked, 'leaving'> & {readonly name: string}
): Result.Async<void, WhyNotFollowed> => {
  const asThePlayer = () => ({...bearing(token), signal: patience.runsOutAfter(patience.whenStaying)});
  return lichessRequests.askWithoutResting(() => http.postForm<unknown>(`${lichess}/api/rel/follow/${name}`, {}, asThePlayer()))
    .or(error => asyncFailure<WhyNotFollowed, unknown>(lichessRequests.isResting()
      ? 'busy'
      : maybe(whyNotFollowed[error]).orElse('silent')))
    // Lichess answers ok when the other player has blocked this one or takes no followers, and follows nobody
    .mBind(() => lichessRequests
      .ask(() => http.get<unknown>(`${lichess}/api/user/${name}?profile=false`, asThePlayer()))
      .mBind(decoded.by(theirs))
      .or(() => asyncFailure<WhyNotFollowed, schema.Output<typeof theirs>>('silent')))
    .mBind(({following}) => following
      ? asyncSuccess<void, WhyNotFollowed>(undefined)
      : asyncFailure<WhyNotFollowed, void>('notAdded'));
};

const nowIn = ({online = false, playing = false}: {readonly online?: boolean; readonly playing?: boolean}): Now => {
  if (playing) return 'playing';
  return online ? 'online' : 'offline';
};

const see = (
  {lichessRequests, lichess, names, leaving}: AskedByAnyone & {readonly names: readonly string[]}
): Result.Async<NowByName, WhyNotSeen> => {
  const everyone = new URLSearchParams({ids: names.map(lichessIds.of).join()}).toString();
  return lichessRequests.ask(() => http.get<unknown>(
    `${lichess}/api/users/status?${everyone}`,
    {signal: patience.runsOutOnLeaving(patience.whenStaying, leaving)}
  ))
    .mBind(decoded.by(around))
    .map((answered): NowByName => new Map(names.flatMap(name =>
      maybe(answered.find(({id}) => id === lichessIds.of(name)))
        .map((friend): readonly (readonly [string, Now])[] => [[name, nowIn(friend)]]).orElse([]))))
    .or(error => asyncFailure<WhyNotSeen, NowByName>(maybe(whyNotSeen[error]).orElse('silent')));
};

export const friendsOnLichess = {list, lastPlayedWith, see, follow};
