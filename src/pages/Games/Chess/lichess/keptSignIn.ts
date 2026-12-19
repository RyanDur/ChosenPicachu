import {attempt, maybe, Maybe, Result, tryCatch} from '@ryandur/sand';
import * as schema from 'schemawax';
import {SignedIn} from './account';

type Shelf = Pick<Storage, 'getItem' | 'setItem' | 'removeItem'>;

type Browser = {readonly sessionStorage: Shelf; readonly localStorage: Shelf};

export type KeptSignIn = SignedIn & {readonly kept: boolean};

const storageKey = 'lichess-sign-in';

const written = schema.object({required: {token: schema.string, name: schema.string, ends: schema.number}});

const signInOn = (shelf: () => Shelf): Maybe<SignedIn> => attempt(() => shelf().getItem(storageKey))
  .mBind(text => attempt((): unknown => JSON.parse(text ?? '')))
  .mBind(parsed => maybe(written.decode(parsed)));

const tokensIn = (browser: Browser): readonly string[] =>
  [signInOn(() => browser.sessionStorage), signInOn(() => browser.localStorage)]
    .flatMap(found => found.map(({token}) => [token]).orElse([]));

const readFrom = (browser: Browser, now: number): Maybe<KeptSignIn> =>
  signInOn(() => browser.sessionStorage).map((signedIn): KeptSignIn => ({...signedIn, kept: false}))
    .or(() => signInOn(() => browser.localStorage).map((signedIn): KeptSignIn => ({...signedIn, kept: true})))
    .mBind(signedIn => maybe(signedIn.ends > now ? signedIn : undefined));

const forgetIn = (browser: Browser): Result<void, 'blocked'> => tryCatch(() => {
  browser.sessionStorage.removeItem(storageKey);
  browser.localStorage.removeItem(storageKey);
}, (): 'blocked' => 'blocked');

const writeTo = (browser: Browser, signedIn: SignedIn, keep: boolean): Result<void, 'blocked'> =>
  forgetIn(browser).mBind(() => tryCatch(
    () => (keep ? browser.localStorage : browser.sessionStorage).setItem(storageKey, JSON.stringify(signedIn)),
    (): 'blocked' => 'blocked'
  ));

export const keptSignIn = {storageKey, readFrom, tokensIn, writeTo, forgetIn};
