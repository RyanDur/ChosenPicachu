import type {LichessBrowser} from './lichessBrowser';
import {heldSignIn, HeldSignIn, signInReturn, SignInReturn} from './signIn';
import {challengeActs, ChallengeActs} from './challenges';
import {followedGameActs, FollowedGameActs} from './followedGame';
import {otherPlayerActs, OtherPlayerActs} from './otherPlayers';
import {minuteOfRest, requests} from './requestQueue';
import {gameActs, GameActs} from './gameActs';
import {playerAccess} from './playerAccess';

type LichessAddresses = {readonly lichess: string; readonly returnTo: string};

export type PlayerActs = GameActs & FollowedGameActs & ChallengeActs & OtherPlayerActs;

export type PlayerSession = SignInReturn & Pick<
  HeldSignIn, 'subscribe' | 'onSignedOut' | 'onSignInEnded' | 'readsAgain' | 'now' | 'signsOut' | 'signsOutToLeave'
> & {readonly acts: PlayerActs};

export const playerSession = (
  browser: LichessBrowser, hearsOfStorage: (tell: () => void) => () => void, {lichess, returnTo}: LichessAddresses
): PlayerSession => {
  const rest = minuteOfRest();
  const lichessRequests = requests(rest);
  const held = heldSignIn(browser, hearsOfStorage, lichess);
  const access = playerAccess({held, locks: browser.navigator.locks});

  return {
    subscribe: held.subscribe,
    onSignedOut: held.onSignedOut,
    onSignInEnded: held.onSignInEnded,
    readsAgain: held.readsAgain,
    now: held.now,
    ...signInReturn({held, browser, lichess, returnTo}),
    signsOut: held.signsOut,
    signsOutToLeave: held.signsOutToLeave,
    acts: {
      ...gameActs({access, crypto: browser.crypto, lichess, lichessRequests}),
      ...followedGameActs({access, learned: held.learned, rest, lichess, lichessRequests}),
      ...challengeActs({access, crypto: browser.crypto, rest, lichess, lichessRequests}),
      ...otherPlayerActs({access, now: held.now, lichess, lichessRequests})
    }
  };
};
