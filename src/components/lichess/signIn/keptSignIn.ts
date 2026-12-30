import {attempt, maybe, Maybe, not, Result, tryCatch} from '@ryandur/sand';
import * as schema from 'schemawax';
import {jsonText, StorageRefusal, storageRefusal} from '@transport';
import {SignIn} from './account';
import type {LichessBrowser} from '../lichessBrowser';
import {permissions} from './permissions';

type Shelves = Pick<LichessBrowser, 'sessionStorage' | 'localStorage'>;

type Shelf = Shelves['localStorage'];

export type KeptSignIn = SignIn & {readonly kept: boolean};

const storageKey = 'lichess-sign-in';

const trialKey = 'lichess-sign-in-trial';

// "Make sure your application can handle at least 512 characters", lichess-org/api, doc/specs/lichess-api.yaml
const longSignIn: SignIn = {
  token: 'x'.repeat(512), name: 'x'.repeat(30), ends: Number.MAX_SAFE_INTEGER, permissions: permissions.asked
};

const written = schema.object({
  required: {token: schema.string, name: schema.string, ends: schema.number},
  optional: {permissions: schema.array(schema.string), isAChilds: schema.boolean}
});

const signInOn = (shelf: () => Shelf): Maybe<SignIn> => attempt(() => shelf().getItem(storageKey))
  .mBind(text => maybe(text))
  .mBind(jsonText.readBy(written))
  .map(({permissions: given = permissions.givenBeforeTheyWereKept, isAChilds, ...signIn}): SignIn =>
    ({...signIn, permissions: given, isChildAccount: isAChilds}));

const textOf = ({isChildAccount: isAChilds, ...signIn}: SignIn): string => JSON.stringify({...signIn, isAChilds});

const tokensIn = (browser: Shelves): readonly string[] =>
  [signInOn(() => browser.sessionStorage), signInOn(() => browser.localStorage)]
    .flatMap(found => found.map(({token}) => [token]).orElse([]));

const readFrom = (browser: Shelves, now: number): Maybe<KeptSignIn> => {
  const stillGood = (signIn: SignIn): Maybe<SignIn> => maybe(signIn.ends > now ? signIn : undefined);
  return signInOn(() => browser.sessionStorage).mBind(stillGood)
    .map((signIn): KeptSignIn => ({...signIn, kept: false}))
    .or(() => signInOn(() => browser.localStorage).mBind(stillGood)
      .map((signIn): KeptSignIn => ({...signIn, kept: true})));
};

const forgetIn = (browser: Shelves): void => {
  attempt(() => browser.sessionStorage.removeItem(storageKey));
  attempt(() => browser.localStorage.removeItem(storageKey));
};

const forgetTokenIn = (browser: Shelves, token: string): void => {
  const forgetOn = (shelf: () => Shelf): void => {
    signInOn(shelf).map(signIn => signIn.token === token && attempt(() => shelf().removeItem(storageKey)));
  };
  forgetOn(() => browser.sessionStorage);
  forgetOn(() => browser.localStorage);
};

const learnIn = (browser: Shelves, {token, isChildAccount}: Pick<SignIn, 'token' | 'isChildAccount'>): void => {
  const learnOn = (shelf: () => Shelf): void => {
    signInOn(shelf).map(signIn => signIn.token === token
      && attempt(() => shelf().setItem(storageKey, textOf({...signIn, isChildAccount}))));
  };
  learnOn(() => browser.sessionStorage);
  learnOn(() => browser.localStorage);
};

const chosenIn = (browser: Shelves, keep: boolean): Shelf => keep ? browser.localStorage : browser.sessionStorage;

const otherIn = (browser: Shelves, keep: boolean): Shelf => chosenIn(browser, not(keep));

const hasRoomIn = (browser: Shelves, keep: boolean): Result<void, StorageRefusal> => tryCatch(() => {
  const shelf = chosenIn(browser, keep);
  shelf.setItem(trialKey, textOf(longSignIn));
  shelf.removeItem(trialKey);
}, storageRefusal.from);

const writeTo = (browser: Shelves, signIn: SignIn, keep: boolean): Result<void, StorageRefusal> => tryCatch(
  () => chosenIn(browser, keep).setItem(storageKey, textOf(signIn)),
  storageRefusal.from
).onSuccess(() => {
  attempt(() => otherIn(browser, keep).removeItem(storageKey));
});

export const keptSignIn = {storageKey, readFrom, tokensIn, hasRoomIn, writeTo, learnIn, forgetIn, forgetTokenIn};
