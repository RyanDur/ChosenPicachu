import {asyncFailure, asyncSuccess, attempt, has, maybe, Maybe, nothing, Result, some, tryCatch} from '@ryandur/sand';
import * as schema from 'schemawax';
import {jsonText, StorageRefusal} from '@transport';
import type {LichessBrowser} from '../lichessBrowser';
import {clientId} from './clientId';
import {permissions} from './permissions';
import {proofKey} from './proofKey';

type Trip = {
  readonly lichess: string;
  readonly returnTo: string;
  readonly from: string;
  readonly keep: boolean;
  readonly player: Maybe<string>;
};

type Approved = {
  readonly type: 'approved';
  readonly code: string;
  readonly secret: string;
  readonly from: string;
  readonly keep: boolean;
  readonly permissions: readonly string[];
};

export type TripAnswer = {readonly wasSignedIn: boolean} & (Approved | {readonly type: 'declined'; readonly from: string} | {
  readonly type: 'refused';
  readonly from?: string;
});

export type DepartureFailure = StorageRefusal | 'insecure';

const storageKey = 'lichess-round-trip';

const written = schema.object({
  required: {secret: schema.string, state: schema.string, from: schema.string, keep: schema.boolean},
  optional: {permissions: schema.array(schema.string), wasSignedIn: schema.boolean}
});

type DepartureRecord = Readonly<Omit<schema.Output<typeof written>, 'permissions'>> & {
  readonly permissions?: readonly string[];
};

const takenFrom = (browser: Pick<LichessBrowser, 'sessionStorage'>): Maybe<DepartureRecord> => attempt(() => {
  const text = browser.sessionStorage.getItem(storageKey);
  browser.sessionStorage.removeItem(storageKey);
  return text;
}).mBind(text => maybe(text)).mBind(jsonText.readBy(written));

const leavingFrom = (
  browser: Pick<LichessBrowser, 'sessionStorage' | 'crypto'>, {lichess, returnTo, from, keep, player}: Trip
): Result.Async<string, DepartureFailure> => {
  const departure: DepartureRecord = {
    secret: proofKey.secret(browser.crypto), state: proofKey.secret(browser.crypto), from, keep,
    wasSignedIn: player.either(() => true, () => false), permissions: permissions.asked
  };
  return proofKey.challengeFor(browser.crypto, departure.secret).mBind(challenge => {
    const address = `${lichess}/oauth?${new URLSearchParams({
      response_type: 'code',
      client_id: clientId,
      redirect_uri: returnTo,
      code_challenge_method: 'S256',
      code_challenge: challenge,
      scope: permissions.inWords(permissions.asked),
      state: departure.state,
      ...player.map((username): Record<string, string> => ({username})).orElse({})
    }).toString()}`;
    return tryCatch(
      () => browser.sessionStorage.setItem(storageKey, JSON.stringify(departure)), () => undefined
    ).either(
      () => asyncSuccess<string, 'blocked'>(address),
      () => asyncFailure<'blocked', string>('blocked')
    );
  });
};

const nobodyLeft: TripAnswer = {type: 'refused', wasSignedIn: false};

const answeredTo = (
  {
    secret, state, from, keep, wasSignedIn = false, permissions: asked = permissions.givenBeforeTheyWereKept
  }: DepartureRecord,
  answer: URLSearchParams
): TripAnswer => {
  if (answer.get('state') !== state) return {type: 'refused', from, wasSignedIn};
  if (answer.get('error') === 'access_denied') return {type: 'declined', from, wasSignedIn};
  return maybe(answer.get('code'))
    .map((code): TripAnswer => ({type: 'approved', code, secret, from, keep, permissions: asked, wasSignedIn}))
    .orElse({type: 'refused', from, wasSignedIn});
};

const answerIn = (browser: Pick<LichessBrowser, 'sessionStorage'>, search: string): Maybe<TripAnswer> => {
  const answer = new URLSearchParams(search);
  return has(answer.get('code')) || has(answer.get('error'))
    ? some(takenFrom(browser).map(departure => answeredTo(departure, answer)).orElse(nobodyLeft))
    : nothing();
};

export const roundTrip = {leavingFrom, answerIn};
