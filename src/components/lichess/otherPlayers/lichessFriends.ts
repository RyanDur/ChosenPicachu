import {asyncFailure, asyncSuccess, has, maybe, Maybe, not, nothing, Result, some} from '@ryandur/sand';
import * as schema from 'schemawax';
import {store} from '@components/store';
import {bodyLines, http, HTTPError, jsonText} from '@transport';
import {tokenHeader} from '../tokenHeader';
import {PlayerRequest} from '../playerRequest';
import {waitLengths} from '../requestQueue';
import {ReadFailure, readFailure} from '../readFailure';
import {Friend, writtenPlayer} from './writtenPlayer';

export type FriendList = {readonly friends: readonly Friend[]; readonly isWhole: boolean};

export type FriendListFailure = 'signInEnded' | 'busy' | 'silent' | 'notPermitted';

type SignedInRequest = PlayerRequest & {readonly leaving: AbortSignal};

const played = schema.object({required: {lastMoveAt: schema.number}});

const friendListFailures: Partial<Record<HTTPError, FriendListFailure>> = {
  [HTTPError.UNAUTHORIZED]: 'signInEnded',
  [HTTPError.TOO_MANY_REQUESTS]: 'busy',
  // Lichess answers 403 when the player has not let this site read who they follow
  [HTTPError.FORBIDDEN]: 'notPermitted'
};

type PartialFailure = {readonly error: HTTPError; readonly arrived: readonly string[]};

const linesAt = (
  address: string, {lichessRequests, timeouts, token, leaving}: SignedInRequest
): Result.Async<readonly string[], PartialFailure> => {
  const taken = store<readonly string[], string>({slice: {initial: [], reduce: (before, line) => [...before, line]}});
  const arrived = (): readonly string[] => taken.state.filter(line => has(line));
  return lichessRequests.ask(() => {
    const {signal, whileListening} = timeouts.signalAfterSilence(waitLengths.answerMilliseconds, leaving);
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

export const lichessFriends = {list, lastPlayedWith};
