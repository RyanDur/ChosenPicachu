import {asyncFailure, asyncSuccess, maybe, Result} from '@ryandur/sand';
import * as schema from 'schemawax';
import {decoded, http, HTTPError} from '@transport';
import {bearing} from './bearing';
import {clientId} from './clientId';
import {WhyNotKnown} from './friendsOnLichess';
import {patience} from './patience';
import {Requests} from './requests';

export type SignedIn = {
  readonly token: string;
  readonly name: string;
  readonly ends: number;
  readonly permissions: readonly string[];
  readonly isAChilds?: boolean;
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

// Lichess writes `kid` only for a child's account, and leaves it out of its documents
const childs = schema.object({optional: {kid: schema.boolean}}).andThen(({kid = false}) => kid);

type Asked = {readonly lichessRequests: Requests; readonly lichess: string; readonly token: string};

type Named = Pick<SignedIn, 'name' | 'isAChilds'>;

const reasons: Partial<Record<HTTPError, NotSignedIn>> = {
  [HTTPError.TOO_MANY_REQUESTS]: 'busy',
  [HTTPError.NETWORK_ERROR]: 'silent'
};

const whyNotKnown: Partial<Record<HTTPError, WhyNotKnown>> = {
  [HTTPError.UNAUTHORIZED]: 'signInEnded',
  [HTTPError.TOO_MANY_REQUESTS]: 'busy',
  [HTTPError.CANNOT_DECODE]: 'unreadable'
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

const accountOf = (lichess: string, token: string, signal: AbortSignal): Result.Async<unknown, HTTPError> =>
  http.get<unknown>(`${lichess}/api/account`, {...bearing(token), signal});

const isAChilds = ({lichessRequests, lichess, token}: Asked): Result.Async<boolean, WhyNotKnown> =>
  lichessRequests.ask(() => accountOf(lichess, token, patience.runsOutAfter(patience.whenStaying)))
    .mBind(decoded.by(childs))
    .or(error => asyncFailure(maybe(whyNotKnown[error]).orElse('silent')));

const nameOf = (lichess: string, token: string, signal: AbortSignal): Result.Async<Named, HTTPError> =>
  accountOf(lichess, token, signal)
    .mBind(answer => decoded.by(player)(answer).map(({username: name}): Named =>
      ({name, isAChilds: maybe(childs.decode(answer)).orElse(undefined)})))
    .or(error => {
      signOut(lichess, [token]);
      return asyncFailure<HTTPError, Named>(error);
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
      .map((named): SignedIn => ({
        token, ...named, ends: now + seconds * millisecondsInASecond, permissions
      })))
    .or(error => asyncFailure(whyNot(error)));
};

export const account = {signIn, isAChilds, signOut, signOutToLeave};
