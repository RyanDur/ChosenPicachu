import {attempt, maybe, Maybe, not, Result, tryCatch} from '@ryandur/sand';
import * as schema from 'schemawax';
import {keptJson} from '../keptJson';
import {StorageRefusal, storageRefusal} from '../storageRefusal';
import {SignedIn} from './account';
import {permissions} from './permissions';

type Shelf = Pick<Storage, 'getItem' | 'setItem' | 'removeItem'>;

type Browser = {readonly sessionStorage: Shelf; readonly localStorage: Shelf};

export type KeptSignIn = SignedIn & {readonly kept: boolean};

const storageKey = 'lichess-sign-in';

const trialKey = 'lichess-sign-in-trial';

// "Make sure your application can handle at least 512 characters", lichess-org/api, doc/specs/lichess-api.yaml
const longSignIn: SignedIn = {
  token: 'x'.repeat(512), name: 'x'.repeat(30), ends: Number.MAX_SAFE_INTEGER, permissions: permissions.asked
};

const written = schema.object({
  required: {token: schema.string, name: schema.string, ends: schema.number},
  optional: {permissions: schema.array(schema.string), isAChilds: schema.boolean}
});

const signInOn = (shelf: () => Shelf): Maybe<SignedIn> => attempt(() => shelf().getItem(storageKey))
  .mBind(text => maybe(text))
  .mBind(keptJson.readBy(written))
  .map(({permissions: given = permissions.givenBeforeTheyWereKept, ...signedIn}): SignedIn =>
    ({...signedIn, permissions: given}));

const tokensIn = (browser: Browser): readonly string[] =>
  [signInOn(() => browser.sessionStorage), signInOn(() => browser.localStorage)]
    .flatMap(found => found.map(({token}) => [token]).orElse([]));

const readFrom = (browser: Browser, now: number): Maybe<KeptSignIn> => {
  const stillGood = (signedIn: SignedIn): Maybe<SignedIn> => maybe(signedIn.ends > now ? signedIn : undefined);
  return signInOn(() => browser.sessionStorage).mBind(stillGood)
    .map((signedIn): KeptSignIn => ({...signedIn, kept: false}))
    .or(() => signInOn(() => browser.localStorage).mBind(stillGood)
      .map((signedIn): KeptSignIn => ({...signedIn, kept: true})));
};

const forgetIn = (browser: Browser): void => {
  attempt(() => browser.sessionStorage.removeItem(storageKey));
  attempt(() => browser.localStorage.removeItem(storageKey));
};

const forgetTokenIn = (browser: Browser, token: string): void => {
  const forgetOn = (shelf: () => Shelf): void => {
    signInOn(shelf).map(signedIn => signedIn.token === token && attempt(() => shelf().removeItem(storageKey)));
  };
  forgetOn(() => browser.sessionStorage);
  forgetOn(() => browser.localStorage);
};

const learnIn = (browser: Browser, {token, isAChilds}: Pick<SignedIn, 'token' | 'isAChilds'>): void => {
  const learnOn = (shelf: () => Shelf): void => {
    signInOn(shelf).map(signedIn => signedIn.token === token
      && attempt(() => shelf().setItem(storageKey, JSON.stringify({...signedIn, isAChilds}))));
  };
  learnOn(() => browser.sessionStorage);
  learnOn(() => browser.localStorage);
};

const chosenIn = (browser: Browser, keep: boolean): Shelf => keep ? browser.localStorage : browser.sessionStorage;

const otherIn = (browser: Browser, keep: boolean): Shelf => chosenIn(browser, not(keep));

const hasRoomIn = (browser: Browser, keep: boolean): Result<void, StorageRefusal> => tryCatch(() => {
  const shelf = chosenIn(browser, keep);
  shelf.setItem(trialKey, JSON.stringify(longSignIn));
  shelf.removeItem(trialKey);
}, storageRefusal.from);

const writeTo = (browser: Browser, signedIn: SignedIn, keep: boolean): Result<void, StorageRefusal> => tryCatch(
  () => chosenIn(browser, keep).setItem(storageKey, JSON.stringify(signedIn)),
  storageRefusal.from
).onSuccess(() => {
  attempt(() => otherIn(browser, keep).removeItem(storageKey));
});

export const keptSignIn = {storageKey, readFrom, tokensIn, hasRoomIn, writeTo, learnIn, forgetIn, forgetTokenIn};
