import type {LichessBrowser} from './lichessBrowser';
import type {LichessTime} from './lichessTime';
import {heldSignIn, HeldSignIn, signInReturn, SignInReturn} from './signIn';
import {challengeActs, ChallengeActs} from './challenges';
import {followedGameActs, FollowedGameActs} from './followedGame';
import {otherPlayerActs, OtherPlayerActs} from './otherPlayers';
import {minuteOfRest, requests, requestTimeouts} from './requestQueue';
import {gameActs, GameActs} from './gameActs';
import {playerAccess} from './playerAccess';

export type SessionNeeds = {
  readonly browser: LichessBrowser;
  readonly hearsOfStorage: (tell: () => void) => () => void;
  readonly time: LichessTime;
  readonly lichess: string;
  readonly returnTo: string;
};

export type PlayerActs = GameActs & FollowedGameActs & ChallengeActs & OtherPlayerActs;

export type PlayerSession = SignInReturn & Pick<
  HeldSignIn, 'subscribe' | 'onSignedOut' | 'onSignInEnded' | 'readsAgain' | 'state' | 'signsOut' | 'signsOutToLeave'
> & {readonly acts: PlayerActs};

export const playerSession = ({browser, hearsOfStorage, time, lichess, returnTo}: SessionNeeds): PlayerSession => {
  const {now, after} = time;
  const rest = minuteOfRest(after);
  const timeouts = requestTimeouts(after);
  const request = {lichessRequests: requests(rest), timeouts, lichess};
  const held = heldSignIn({browser, hearsOfStorage, now, timeouts, lichess});
  const access = playerAccess({held, locks: browser.navigator.locks});

  return {
    subscribe: held.subscribe,
    onSignedOut: held.onSignedOut,
    onSignInEnded: held.onSignInEnded,
    readsAgain: held.readsAgain,
    state: held.state,
    ...signInReturn({held, browser, now, timeouts, lichess, returnTo}),
    signsOut: held.signsOut,
    signsOutToLeave: held.signsOutToLeave,
    acts: {
      ...gameActs({access, crypto: browser.crypto, ...request}),
      ...followedGameActs({access, learned: held.learned, rest, after, ...request}),
      ...challengeActs({access, crypto: browser.crypto, rest, after, ...request}),
      ...otherPlayerActs({access, ...request})
    }
  };
};
