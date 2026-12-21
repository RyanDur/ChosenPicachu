import {asyncFailure, asyncSuccess, maybe, Result} from '@ryandur/sand';
import * as schema from 'schemawax';
import {decoded, http, HTTPError} from '@transport';
import {patience} from './patience';
import {Requests} from './requests';
import {Friend, writtenPlayer} from './writtenPlayer';

export type WhyNotFound = 'busy' | 'silent';

export type RatedByName = ReadonlyMap<string, Friend>;

type Asked = {readonly lichessRequests: Requests; readonly lichess: string; readonly leaving: AbortSignal};

const whyNotFound: Partial<Record<HTTPError, WhyNotFound>> = {[HTTPError.TOO_MANY_REQUESTS]: 'busy'};

const whyNot = <T>(error: HTTPError): Result.Async<T, WhyNotFound> =>
  asyncFailure(maybe(whyNotFound[error]).orElse('silent'));

const matches = schema.object({
  required: {result: schema.array(schema.object({required: {name: schema.string}}))}
});

// Lichess still answers for a closed account, with disabled: true (JsonView.scala:68-72, lichess-org/lila)
const player = schema.object({required: {username: schema.string}, optional: {disabled: schema.boolean}});

// Lichess's autocomplete answers three letters with an exact name only (Cached.scala:83-85, lichess-org/lila)
const lettersToSearch = 4;

// the shortest and longest names on Lichess (historicalRegex, userId.scala:63), and none starts with a dash or an
// underscore
const shortestName = 2;
const longestName = 30;

const startOfAName = new RegExp(`^[a-z\\d][\\w-]{${shortestName - 1},${longestName - 1}}$`, 'i');

const canBeSearchedFor = (term: string): boolean => startOfAName.test(term);

const startingWith = (answer: unknown): Result.Async<readonly string[], HTTPError> =>
  decoded.by(matches)(answer).map(({result}): readonly string[] => result.map(({name}) => name));

const namedWholly = (answer: unknown): Result.Async<readonly string[], HTTPError> =>
  decoded.by(player)(answer).map(({username, disabled = false}): readonly string[] => disabled ? [] : [username]);

const find = (
  {lichessRequests, lichess, term, leaving}: Asked & {readonly term: string}
): Result.Async<readonly string[], WhyNotFound> => {
  const isWhole = term.length < lettersToSearch;
  const address = isWhole
    ? `${lichess}/api/user/${term}?profile=false`
    : `${lichess}/api/player/autocomplete?${new URLSearchParams({object: 'true', term}).toString()}`;
  return lichessRequests.ask(() => http.get<unknown>(
    address, {signal: patience.runsOutOnLeaving(patience.whenStaying, leaving)}
  ))
    .mBind(isWhole ? namedWholly : startingWith)
    .or(error => isWhole && error === HTTPError.NOT_FOUND
      ? asyncSuccess<readonly string[], WhyNotFound>([])
      : whyNot<readonly string[]>(error));
};

const rate = (
  {lichessRequests, lichess, names, leaving}: Asked & {readonly names: readonly string[]}
): Result.Async<RatedByName, WhyNotFound> =>
  lichessRequests.ask(() => http.postText<unknown>(
    `${lichess}/api/users`, names.join(),
    {signal: patience.runsOutOnLeaving(patience.whenStaying, leaving)}
  ))
    .mBind(decoded.by(schema.array(writtenPlayer.shape)))
    .map((players): RatedByName => new Map(players.map(writtenPlayer.read).map(player => [player.name, player])))
    .or(whyNot<RatedByName>);

export const playersOnLichess = {lettersToSearch, shortestName, longestName, canBeSearchedFor, find, rate};
