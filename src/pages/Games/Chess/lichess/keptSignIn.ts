import {maybe, Maybe, nothing, Result, tryCatch} from '@ryandur/sand';
import * as schema from 'schemawax';
import {SignedIn} from './account';

type Shelf = Pick<Storage, 'getItem' | 'setItem' | 'removeItem'>;

type Browser = {readonly sessionStorage: Shelf; readonly localStorage: Shelf};

export type KeptSignIn = SignedIn & {readonly kept: boolean};

const name = 'lichess-sign-in';

const written = schema.object({required: {token: schema.string, name: schema.string, ends: schema.number}});

const signInWritten = (text: string): Maybe<SignedIn> =>
  tryCatch((): unknown => JSON.parse(text), () => undefined)
    .map(parsed => maybe(written.decode(parsed)))
    .orElse(nothing());

const signInOn = (shelf: () => Shelf): Maybe<SignedIn> =>
  tryCatch(() => maybe(shelf().getItem(name)), () => undefined).orElse(nothing()).mBind(signInWritten);

const readFrom = (browser: Browser, now: number): Maybe<KeptSignIn> =>
  signInOn(() => browser.sessionStorage).map((signedIn): KeptSignIn => ({...signedIn, kept: false}))
    .or(() => signInOn(() => browser.localStorage).map((signedIn): KeptSignIn => ({...signedIn, kept: true})))
    .mBind(signedIn => maybe(signedIn.ends > now ? signedIn : undefined));

const forgetIn = (browser: Browser): Result<void, 'blocked'> => tryCatch(() => {
  browser.sessionStorage.removeItem(name);
  browser.localStorage.removeItem(name);
}, (): 'blocked' => 'blocked');

const writeTo = (browser: Browser, signedIn: SignedIn, keep: boolean): Result<void, 'blocked'> =>
  forgetIn(browser).mBind(() => tryCatch(
    () => (keep ? browser.localStorage : browser.sessionStorage).setItem(name, JSON.stringify(signedIn)),
    (): 'blocked' => 'blocked'
  ));

export const keptSignIn = {name, readFrom, writeTo, forgetIn};
