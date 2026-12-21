import {asyncFailure, maybe, Result} from '@ryandur/sand';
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

// Lichess answers three letters with an exact name only, and no name there starts with a dash or an underscore
const lettersToSearch = 4;

// no name on Lichess is longer
const longestName = 30;

const startOfAName = new RegExp(`^[a-z\\d][\\w-]{${lettersToSearch - 1},${longestName - 1}}$`, 'i');

const canBeSearchedFor = (term: string): boolean => startOfAName.test(term);

const find = (
  {lichessRequests, lichess, term, leaving}: Asked & {readonly term: string}
): Result.Async<readonly string[], WhyNotFound> => {
  const asked = new URLSearchParams({object: 'true', term}).toString();
  return lichessRequests.ask(() => http.get<unknown>(
    `${lichess}/api/player/autocomplete?${asked}`,
    {signal: patience.runsOutOnLeaving(patience.whenStaying, leaving)}
  ))
    .mBind(decoded.by(matches))
    .map(({result}): readonly string[] => result.map(({name}) => name))
    .or(whyNot<readonly string[]>);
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

export const playersOnLichess = {lettersToSearch, longestName, canBeSearchedFor, find, rate};
