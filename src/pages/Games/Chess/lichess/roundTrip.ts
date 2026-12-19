import {asyncFailure, asyncSuccess, attempt, has, maybe, Maybe, nothing, Result, some, tryCatch} from '@ryandur/sand';
import * as schema from 'schemawax';
import {clientId} from './clientId';
import {proofKey} from './proofKey';

type Browser = {readonly sessionStorage: Pick<Storage, 'getItem' | 'setItem' | 'removeItem'>};

type Trip = {readonly lichess: string; readonly returnTo: string; readonly from: string; readonly keep: boolean};

type Approved = {
  readonly type: 'approved';
  readonly code: string;
  readonly secret: string;
  readonly from: string;
  readonly keep: boolean;
};

export type Back = Approved | {readonly type: 'declined'; readonly from: string} | {
  readonly type: 'refused';
  readonly from?: string;
};

const storageKey = 'lichess-round-trip';

const permission = 'board:play';

const written = schema.object({
  required: {secret: schema.string, state: schema.string, from: schema.string, keep: schema.boolean}
});

type Left = schema.Output<typeof written>;

const leftIn = (text: string | null): Maybe<Left> =>
  attempt((): unknown => JSON.parse(text ?? '')).mBind(parsed => maybe(written.decode(parsed)));

const takenFrom = (browser: Browser): Maybe<Left> => attempt(() => {
  const text = browser.sessionStorage.getItem(storageKey);
  browser.sessionStorage.removeItem(storageKey);
  return text;
}).mBind(leftIn);

const leavingFrom = (browser: Browser, {lichess, returnTo, from, keep}: Trip): Result.Async<string, 'blocked'> => {
  const left: Left = {secret: proofKey.secret(), state: proofKey.secret(), from, keep};
  return tryCatch(() => browser.sessionStorage.setItem(storageKey, JSON.stringify(left)), () => undefined).either(
    () => proofKey.challengeFor(left.secret).map(challenge => `${lichess}/oauth?${new URLSearchParams({
      response_type: 'code',
      client_id: clientId,
      redirect_uri: returnTo,
      code_challenge_method: 'S256',
      code_challenge: challenge,
      scope: permission,
      state: left.state
    }).toString()}`).mBind(address => asyncSuccess<string, 'blocked'>(address)),
    () => asyncFailure<'blocked', string>('blocked')
  );
};

const nobodyLeft: Back = {type: 'refused'};

const answeredTo = ({secret, state, from, keep}: Left, answer: URLSearchParams): Back => {
  if (answer.get('state') !== state) return {type: 'refused', from};
  if (answer.get('error') === 'access_denied') return {type: 'declined', from};
  return maybe(answer.get('code'))
    .map((code): Back => ({type: 'approved', code, secret, from, keep}))
    .orElse({type: 'refused', from});
};

const backTo = (browser: Browser, search: string): Maybe<Back> => {
  const answer = new URLSearchParams(search);
  return has(answer.get('code')) || has(answer.get('error'))
    ? some(takenFrom(browser).map(left => answeredTo(left, answer)).orElse(nobodyLeft))
    : nothing();
};

export const roundTrip = {leavingFrom, backTo};
