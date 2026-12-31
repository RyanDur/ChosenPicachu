import {asyncFailure, maybe, Result} from '@ryandur/sand';
import {maybes} from '@components/maybes';
import * as schema from 'schemawax';
import {decoded, http, HTTPError} from '@transport';
import {lichessIds} from '../lichessIds';
import {waitLengths} from '../requestQueue';
import {ReadFailure, readFailure} from '../readFailure';
import {PublicRequest} from './publicRequest';

export type Presence = 'playing' | 'online' | 'offline';

export type FriendPresences = ReadonlyMap<string, Presence>;

export type PresenceFailure = Exclude<ReadFailure, 'signInEnded'>;

const around = schema.array(schema.object({
  required: {id: schema.string},
  optional: {online: schema.boolean, playing: schema.boolean}
}));

const presenceFailure = (error: HTTPError): PresenceFailure => {
  const why = readFailure.from(error);
  return why === 'signInEnded' ? 'silent' : why;
};

const presenceIn = (
  {online = false, playing = false}: {readonly online?: boolean; readonly playing?: boolean}
): Presence => {
  if (playing) return 'playing';
  return online ? 'online' : 'offline';
};

const see = (
  {lichessRequests, timeouts, lichess, names, leaving}: PublicRequest & {readonly names: readonly string[]}
): Result.Async<FriendPresences, PresenceFailure> => {
  const everyone = new URLSearchParams({ids: names.map(lichessIds.of).join()}).toString();
  return lichessRequests.ask(() => http.get<unknown>(
    `${lichess}/api/users/status?${everyone}`,
    {signal: timeouts.signalAfter(waitLengths.answerMilliseconds, leaving)}
  ))
    .mBind(decoded.by(around))
    .map((answered): FriendPresences => new Map(maybes.valuesIn(names.map(name =>
      maybe(answered.find(({id}) => id === lichessIds.of(name)))
        .map((friend): readonly [string, Presence] => [name, presenceIn(friend)])))))
    .or(error => asyncFailure<PresenceFailure, FriendPresences>(presenceFailure(error)));
};

export const lichessPresences = {see};
