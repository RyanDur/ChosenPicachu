import {asyncFailure, asyncSuccess, has, maybe, Maybe, not, nothing, Result, some} from '@ryandur/sand';
import * as schema from 'schemawax';
import {store} from '@components/store';
import {http, HTTPError} from '@transport';
import {keptJson} from '../keptJson';
import {bearing} from './bearing';
import {patience} from './patience';
import {Requests} from './requests';

export type Friend = {readonly name: string; readonly rapid?: number};

export type FriendsListed = {readonly friends: readonly Friend[]; readonly isWhole: boolean};

type WhyNotAnswered = 'signInEnded' | 'busy' | 'silent';

export type WhyNoFriends = WhyNotAnswered | 'notPermitted';

export type WhyNotKnown = WhyNotAnswered | 'unreadable';

type Asked = {
  readonly lichessRequests: Requests;
  readonly lichess: string;
  readonly token: string;
  readonly leaving: AbortSignal;
};

const someone = schema.object({
  required: {username: schema.string},
  optional: {perfs: schema.object({
    optional: {rapid: schema.object({required: {games: schema.number, rating: schema.number}})}
  })}
});

const played = schema.object({required: {lastMoveAt: schema.number}});

const whyNotAnswered: Partial<Record<HTTPError, WhyNotAnswered>> = {
  [HTTPError.UNAUTHORIZED]: 'signInEnded',
  [HTTPError.TOO_MANY_REQUESTS]: 'busy'
};

const whyNoFriends: Partial<Record<HTTPError, WhyNoFriends>> = {
  ...whyNotAnswered,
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

const friendIn = (line: string): Maybe<Friend> => keptJson.readBy(someone)(line).map(({username: name, perfs}) => ({
  name,
  rapid: maybe(perfs).mBind(({rapid}) => maybe(rapid)).mBind(({games, rating}) => games > 0 ? some(rating) : nothing())
    .orElse(undefined)
}));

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
    .or(({error}) => asyncFailure<WhyNotKnown, readonly string[]>(maybe(whyNotAnswered[error]).orElse('silent')))
    .mBind(([game]) => not(has(game))
      ? asyncSuccess<Maybe<number>, WhyNotKnown>(nothing())
      : keptJson.readBy(played)(game).map(({lastMoveAt}) => asyncSuccess<Maybe<number>, WhyNotKnown>(some(lastMoveAt)))
        .orElse(asyncFailure('unreadable')));
};

export const friendsOnLichess = {list, lastPlayedWith};
