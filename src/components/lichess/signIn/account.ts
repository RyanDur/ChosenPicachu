import {asyncFailure, asyncSuccess, maybe, Result} from '@ryandur/sand';
import * as schema from 'schemawax';
import {millisecondsInSecond} from 'date-fns/constants';
import {decoded, http, HTTPError} from '@transport';
import {tokenHeader} from '../tokenHeader';
import {clientId} from './clientId';
import {PlayerRequest} from '../playerRequest';
import {requestTimeouts} from '../requestQueue';
import {ReadFailure, readFailure} from '../readFailure';

export type SignIn = {
  readonly token: string;
  readonly name: string;
  readonly ends: number;
  readonly permissions: readonly string[];
  readonly isChildAccount?: boolean;
};

export type AccountFailure = 'busy' | 'silent' | 'refused';

type Approval = {
  readonly lichess: string;
  readonly code: string;
  readonly secret: string;
  readonly returnTo: string;
  readonly permissions: readonly string[];
  readonly now: number;
};

const tokenGiven = schema.object({required: {access_token: schema.string, expires_in: schema.number}});

const player = schema.object({required: {username: schema.string}});

// Lichess writes `kid` only for a child's account, and leaves it out of its documents
const childs = schema.object({optional: {kid: schema.boolean}}).andThen(({kid = false}) => kid);

type AccountHolder = Pick<SignIn, 'name' | 'isChildAccount'>;

const reasons: Partial<Record<HTTPError, AccountFailure>> = {
  [HTTPError.TOO_MANY_REQUESTS]: 'busy',
  [HTTPError.NETWORK_ERROR]: 'silent'
};

const accountFailure = (error: HTTPError): AccountFailure => maybe(reasons[error]).orElse('refused');

const takenBack = (lichess: string, token: string, signal: AbortSignal): Result.Async<void, never> =>
  http.delete(`${lichess}/api/token`, {headers: tokenHeader.with(token), signal}).either(
    () => asyncSuccess<void, never>(undefined),
    () => asyncSuccess<void, never>(undefined)
  );

// "Only make one request at a time": the rate limiting section of lichess-org/api's doc/specs/lichess-api.yaml
const oneAfterAnother = (
  tokens: readonly string[], takeBack: (token: string) => Result.Async<void, never>
): Result.Async<void, never> =>
  tokens.reduce((before, token) => before.mBind(() => takeBack(token)), asyncSuccess<void, never>(undefined));

const signOut = (lichess: string, tokens: readonly string[]): Result.Async<void, never> =>
  oneAfterAnother(tokens, token =>
    takenBack(lichess, token, requestTimeouts.after(requestTimeouts.stayingMilliseconds)));

const signOutToLeave = (lichess: string, tokens: readonly string[]): Result.Async<void, never> =>
  oneAfterAnother(tokens, token =>
    takenBack(lichess, token, requestTimeouts.after(requestTimeouts.leavingMilliseconds)));

const accountOf = (lichess: string, token: string, signal: AbortSignal): Result.Async<unknown, HTTPError> =>
  http.get<unknown>(`${lichess}/api/account`, {headers: tokenHeader.with(token), signal});

const isChildAccount = ({lichessRequests, lichess, token}: PlayerRequest): Result.Async<boolean, ReadFailure> =>
  lichessRequests
    .askGivingWay(cutInto =>
      accountOf(lichess, token, requestTimeouts.after(requestTimeouts.stayingMilliseconds, cutInto)))
    .mBind(decoded.by(childs))
    .or(error => asyncFailure(readFailure.from(error)));

const nameOf = (lichess: string, token: string, signal: AbortSignal): Result.Async<AccountHolder, HTTPError> =>
  accountOf(lichess, token, signal)
    .mBind(answer => decoded.by(player)(answer).map(({username: name}): AccountHolder =>
      ({name, isChildAccount: maybe(childs.decode(answer)).orElse(undefined)})))
    .or(error => {
      signOut(lichess, [token]);
      return asyncFailure<HTTPError, AccountHolder>(error);
    });

const signIn = (
  {lichess, code, secret, returnTo, permissions, now}: Approval
): Result.Async<SignIn, AccountFailure> => {
  const signal = requestTimeouts.after(requestTimeouts.stayingMilliseconds);
  return http.postForm<unknown>(`${lichess}/api/token`, {
    grant_type: 'authorization_code', code, code_verifier: secret, redirect_uri: returnTo, client_id: clientId
  }, {signal})
    .mBind(decoded.by(tokenGiven))
    .mBind(({access_token: token, expires_in: seconds}) => nameOf(lichess, token, signal)
      .map((holder): SignIn => ({
        token, ...holder, ends: now + seconds * millisecondsInSecond, permissions
      })))
    .or(error => asyncFailure(accountFailure(error)));
};

export const account = {signIn, isChildAccount, signOut, signOutToLeave};
