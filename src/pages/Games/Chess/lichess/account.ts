import {asyncFailure, asyncSuccess, maybe, Result} from '@ryandur/sand';
import * as schema from 'schemawax';
import {decoded, http, HTTPError} from '@transport';
import {bearing} from './bearing';
import {clientId} from './clientId';
import {patience} from './patience';

export type SignedIn = {
  readonly token: string;
  readonly name: string;
  readonly ends: number;
  readonly permissions: readonly string[];
};

export type NotSignedIn = 'busy' | 'silent' | 'refused';

type Approval = {
  readonly lichess: string;
  readonly code: string;
  readonly secret: string;
  readonly returnTo: string;
  readonly permissions: readonly string[];
  readonly now: number;
};

const millisecondsInASecond = 1000;

const tokenGiven = schema.object({required: {access_token: schema.string, expires_in: schema.number}});

const player = schema.object({required: {username: schema.string}});

const reasons: Partial<Record<HTTPError, NotSignedIn>> = {
  [HTTPError.TOO_MANY_REQUESTS]: 'busy',
  [HTTPError.NETWORK_ERROR]: 'silent'
};

const whyNot = (error: HTTPError): NotSignedIn => maybe(reasons[error]).orElse('refused');

const takenBack = (lichess: string, token: string, signal: AbortSignal): Result.Async<void, never> =>
  http.delete(`${lichess}/api/token`, {...bearing(token), signal}).either(
    () => asyncSuccess<void, never>(undefined),
    () => asyncSuccess<void, never>(undefined)
  );

// "Only make one request at a time": the rate limiting section of lichess-org/api's doc/specs/lichess-api.yaml
const oneAfterAnother = (
  tokens: readonly string[], takeBack: (token: string) => Result.Async<void, never>
): Result.Async<void, never> =>
  tokens.reduce((before, token) => before.mBind(() => takeBack(token)), asyncSuccess<void, never>(undefined));

const signOut = (lichess: string, tokens: readonly string[]): Result.Async<void, never> =>
  oneAfterAnother(tokens, token => takenBack(lichess, token, patience.runsOutAfter(patience.whenStaying)));

const signOutToLeave = (lichess: string, tokens: readonly string[]): Result.Async<void, never> =>
  oneAfterAnother(tokens, token => takenBack(lichess, token, patience.runsOutAfter(patience.whenLeaving)));

const nameOf = (lichess: string, token: string, signal: AbortSignal): Result.Async<string, HTTPError> =>
  http.get<unknown>(`${lichess}/api/account`, {...bearing(token), signal})
    .mBind(decoded.by(player))
    .map(({username}) => username)
    .or(error => {
      signOut(lichess, [token]);
      return asyncFailure<HTTPError, string>(error);
    });

const signIn = (
  {lichess, code, secret, returnTo, permissions, now}: Approval
): Result.Async<SignedIn, NotSignedIn> => {
  const signal = patience.runsOutAfter(patience.whenStaying);
  return http.postForm<unknown>(`${lichess}/api/token`, {
    grant_type: 'authorization_code', code, code_verifier: secret, redirect_uri: returnTo, client_id: clientId
  }, {signal})
    .mBind(decoded.by(tokenGiven))
    .mBind(({access_token: token, expires_in: seconds}) => nameOf(lichess, token, signal)
      .map((name): SignedIn => ({
        token, name, ends: now + seconds * millisecondsInASecond, permissions
      })))
    .or(error => asyncFailure(whyNot(error)));
};

export const account = {signIn, signOut, signOutToLeave};
