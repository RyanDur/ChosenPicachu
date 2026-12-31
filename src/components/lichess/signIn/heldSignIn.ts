import {has, maybe, Maybe, Result} from '@ryandur/sand';
import {reducers, store} from '@components/store';
import {unions} from '@components/unions';
import type {LichessBrowser} from '../lichessBrowser';
import type {RequestTimeouts} from '../requestQueue';
import {account, SignIn} from './account';
import {KeptSignIn, keptSignIn} from './keptSignIn';
import {SignInChange, signInChange} from './signInChange';

type SignedIn = {readonly type: 'signedIn'; readonly who: KeptSignIn; readonly isApproving: boolean};

export type SignInState =
  | {readonly type: 'signedOut'}
  | {readonly type: 'signingIn'}
  | {readonly type: 'justSignedOut'}
  | SignedIn;

type Player = {readonly signInState: SignInState; readonly answered?: string; readonly endedToken?: string};

// a tab hears no `storage` event for what it wrote itself
const lichessAnswered = 'lichess-answered';

const signedOut: SignInState = {type: 'signedOut'};
const signingIn: SignInState = {type: 'signingIn'};

const signInStateFrom = (signIn: Maybe<KeptSignIn>, otherwise: SignInState): SignInState =>
  signIn.map((who): SignInState => ({type: 'signedIn', who, isApproving: false})).orElse(otherwise);

const left = (held: Player): Player => unions.someCaseOf(held.signInState, {
  signedIn: (): Player => ({...held, signInState: {type: 'justSignedOut'}})
}).orElse({...held, signInState: signedOut});

const approving = (signInState: SignInState): SignInState => unions.someCaseOf(signInState, {
  signedIn: (signedIn): SignInState => ({...signedIn, isApproving: true})
}).orElse(signingIn);

const signedInReadAgain = (
  {who: before, isApproving}: SignedIn, signIn: Maybe<KeptSignIn>, approvalFallback: SignInState
): SignInState => signIn
  .map((who): SignInState => ({type: 'signedIn', who, isApproving: isApproving && who.name === before.name}))
  .orElse(isApproving ? approvalFallback : signedOut);

const readAgain = (
  held: SignInState, signIn: Maybe<KeptSignIn>, approvalFallback: SignInState
): SignInState => unions.caseOf(held, {
  signingIn: (signInState): SignInState => signInState,
  signedIn: (signInState): SignInState => signedInReadAgain(signInState, signIn, approvalFallback),
  signedOut: (): SignInState => signInStateFrom(signIn, signedOut),
  justSignedOut: (): SignInState => signInStateFrom(signIn, signedOut)
});

const isSignedInWith = (signInState: SignInState, token: string): boolean => unions.someCaseOf(signInState, {
  signedIn: ({who}): boolean => who.token === token
}).orElse(false);

const isSigningIn = (signInState: SignInState): boolean =>
  unions.someCaseOf(signInState, {signingIn: (): boolean => true}).orElse(false);

const hasNewlyEnded = (before: Player, {endedToken}: Player): boolean =>
  has(endedToken) && (endedToken !== before.endedToken || isSigningIn(before.signInState));

const playerAfter = reducers.from<Player, SignInChange>({
  answered: (held, {search}): Player => ({...held, answered: search}),
  started: ({answered}): Player => ({answered, signInState: signingIn}),
  approvalStarted: ({answered, signInState}): Player => ({answered, signInState: approving(signInState)}),
  settled: (held, {signIn}): Player => ({...held, signInState: signInStateFrom(signIn, signedOut)}),
  signedOut: left,
  keptOneChecked: (held, {signIn}): Player =>
    ({...held, signInState: readAgain(held.signInState, signIn, signedOut)}),
  ended: (held, {signIn, refusedToken}): Player => ({
    ...held,
    signInState: readAgain(held.signInState, signIn, signingIn),
    endedToken: isSignedInWith(held.signInState, refusedToken) ? refusedToken : held.endedToken
  }),
  ranOut: (held, {signIn, token}): Player =>
    ({...held, signInState: readAgain(held.signInState, signIn, signingIn), endedToken: token})
});

export type HeldSignIn = {
  readonly state: () => SignInState;
  readonly onChange: (heard: () => void) => () => void;
  readonly onSignedOut: (heard: () => void) => () => void;
  readonly onSignInEnded: (heard: () => void) => () => void;
  readonly subscribe: (changed: () => void) => () => void;
  readonly readsAgain: () => void;
  readonly refused: (token: string) => void;
  readonly learned: (account: Pick<SignIn, 'token' | 'isChildAccount'>) => void;
  readonly hasAnswered: (search: string) => boolean;
  readonly answers: (search: string) => void;
  readonly startsAnswering: (wasSignedIn: boolean) => void;
  readonly settles: () => void;
  readonly signsOut: () => void;
  readonly signsOutToLeave: () => Result.Async<void, never>;
};

type HeldSignInNeeds = {
  readonly browser: LichessBrowser;
  readonly hearsOfStorage: (tell: () => void) => () => void;
  readonly now: () => number;
  readonly timeouts: RequestTimeouts;
  readonly lichess: string;
};

export const heldSignIn = ({browser, hearsOfStorage, now, timeouts, lichess}: HeldSignInNeeds): HeldSignIn => {
  const read = (): Maybe<KeptSignIn> => keptSignIn.readFrom(browser, now());
  const player = store<Player, SignInChange>({slice: {
    initial: {signInState: signInStateFrom(read(), signedOut)}, reduce: playerAfter
  }});

  const runOutAt = (moment: number): Maybe<SignIn> => {
    const known = unions.someCaseOf(player.state.signInState, {signedIn: ({who}): readonly SignIn[] => [who]})
      .orElse(keptSignIn.allIn(browser));
    return maybe(known.find(signIn => keptSignIn.hasRunOut(signIn, moment)));
  };

  const readsAgain = (): void => {
    const moment = now();
    const runOut = runOutAt(moment);
    keptSignIn.forgetRunOutIn(browser, moment);
    const signIn = keptSignIn.readFrom(browser, moment);
    player.dispatch(runOut.map(({token}): SignInChange => signInChange.ranOut({signIn, token}))
      .orElse(signInChange.keptOneChecked({signIn})));
  };

  const tokensForgotten = (): readonly string[] => {
    const tokens = keptSignIn.tokensIn(browser);
    keptSignIn.forgetIn(browser);
    player.dispatch(signInChange.signedOut());
    return tokens;
  };

  return {
    state: () => player.state.signInState,
    onChange: heard => player.subscribe(() => heard()),
    onSignedOut: heard => player.subscribe((previous, current) => {
      const {signInState} = current();
      if (signInState !== previous.signInState) unions.someCaseOf(signInState, {justSignedOut: (): void => heard()});
    }),
    onSignInEnded: heard => player.subscribe((previous, current) => {
      const latest = current();
      if (hasNewlyEnded(previous, latest)) unions.someCaseOf(latest.signInState, {signedOut: (): void => heard()});
    }),
    subscribe: changed => {
      const stopHearing = player.subscribe(() => changed());
      const stopHearingOfStorage = hearsOfStorage(readsAgain);
      browser.addEventListener(lichessAnswered, readsAgain);
      return () => {
        stopHearingOfStorage();
        browser.removeEventListener(lichessAnswered, readsAgain);
        stopHearing();
      };
    },
    readsAgain,
    refused: token => {
      keptSignIn.forgetTokenIn(browser, token);
      keptSignIn.forgetRunOutIn(browser, now());
      player.dispatch(signInChange.ended({signIn: read(), refusedToken: token}));
    },
    learned: known => {
      keptSignIn.learnIn(browser, known);
      readsAgain();
    },
    hasAnswered: search => search === player.state.answered,
    answers: search => player.dispatch(signInChange.answered({search})),
    startsAnswering: wasSignedIn =>
      player.dispatch(wasSignedIn ? signInChange.approvalStarted() : signInChange.started()),
    settles: () => {
      player.dispatch(signInChange.settled({signIn: read()}));
      browser.dispatchEvent(new Event(lichessAnswered));
    },
    signsOut: () => {
      account.signOut({lichess, timeouts}, tokensForgotten());
    },
    signsOutToLeave: () => account.signOutToLeave({lichess, timeouts}, tokensForgotten())
  };
};
