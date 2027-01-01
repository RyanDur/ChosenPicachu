import {asyncFailure, asyncSuccess, maybe, Result} from '@ryandur/sand';
import * as schema from 'schemawax';
import {decoded, http, HTTPError} from '@transport';
import {waitLengths} from '../requestQueue';
import {PublicRequest} from './publicRequest';
import {Friend, writtenPlayer} from './writtenPlayer';

export type SearchFailure = 'busy' | 'silent';

export type RatedPlayers = ReadonlyMap<string, Friend>;

const searchFailures: Partial<Record<HTTPError, SearchFailure>> = {[HTTPError.TOO_MANY_REQUESTS]: 'busy'};

const failedSearch = <T>(error: HTTPError): Result.Async<T, SearchFailure> =>
  asyncFailure(maybe(searchFailures[error]).orElse('silent'));

const matches = schema.object({
  required: {result: schema.array(schema.object({required: {name: schema.string}}))}
});

// Lichess still answers for a closed account, with disabled: true (JsonView.scala:68-72, lichess-org/lila)
const player = schema.object({required: {username: schema.string}, optional: {disabled: schema.boolean}});

// Lichess's autocomplete answers three letters with an exact name only (Cached.scala:83-85, lichess-org/lila)
const lettersToSearch = 4;

// the most names Lichess's autocomplete sends (Cached.scala:78, lichess-org/lila)
const mostFound = 12;

// the shortest and longest names on Lichess (historicalRegex, userId.scala:63), and none starts with a dash or an
// underscore
const shortestName = 2;
const longestName = 30;

const nameStartPattern = new RegExp(`^[a-z\\d][\\w-]{${shortestName - 1},${longestName - 1}}$`, 'i');

const canBeSearchedFor = (term: string): boolean => nameStartPattern.test(term);

const startingWith = (answer: unknown): Result.Async<readonly string[], HTTPError> =>
  decoded.by(matches)(answer).map(({result}): readonly string[] => result.map(({name}) => name));

const namedWholly = (answer: unknown): Result.Async<readonly string[], HTTPError> =>
  decoded.by(player)(answer).map(({username, disabled = false}): readonly string[] => disabled ? [] : [username]);

const find = (
  {lichessRequests, timeouts, lichess, term, leaving}: PublicRequest & {readonly term: string}
): Result.Async<readonly string[], SearchFailure> => {
  const isWhole = term.length < lettersToSearch;
  const address = isWhole
    ? `${lichess}/api/user/${term}?profile=false`
    : `${lichess}/api/player/autocomplete?${new URLSearchParams({object: 'true', term}).toString()}`;
  return lichessRequests.ask(() => http.get<unknown>(
    address, {signal: timeouts.signalAfter(waitLengths.answerMilliseconds, leaving)}
  ))
    .mBind(isWhole ? namedWholly : startingWith)
    .or(error => isWhole && error === HTTPError.NOT_FOUND
      ? asyncSuccess<readonly string[], SearchFailure>([])
      : failedSearch<readonly string[]>(error));
};

const rate = (
  {lichessRequests, timeouts, lichess, names, leaving}: PublicRequest & {readonly names: readonly string[]}
): Result.Async<RatedPlayers, SearchFailure> =>
  lichessRequests.ask(() => http.postText<unknown>(
    `${lichess}/api/users`, names.join(),
    {signal: timeouts.signalAfter(waitLengths.answerMilliseconds, leaving)}
  ))
    .mBind(decoded.by(schema.array(writtenPlayer.shape)))
    .map((players): RatedPlayers => new Map(players.map(writtenPlayer.read).map(player => [player.name, player])))
    .or(failedSearch<RatedPlayers>);

export const lichessPlayers = {lettersToSearch, mostFound, shortestName, longestName, canBeSearchedFor, find, rate};
