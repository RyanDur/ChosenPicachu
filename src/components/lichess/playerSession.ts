import {Maybe, Result} from '@ryandur/sand';
import {unions} from '@components/unions';
import type {LichessBrowser} from './lichessBrowser';
import {heldSignIn, SignInState, Permission, permissions, signInReturn, SignInReturn} from './signIn';
import {challengeActs, ChallengeActs} from './challenges';
import {followedGameActs, FollowedGameActs} from './followedGame';
import {
  FriendList, lichessFriends, FriendPresences, FriendListFailure, FollowFailure, PresenceFailure, lichessPlayers,
  RatedPlayers, SearchFailure
} from './otherPlayers';
import {minuteOfRest, requests} from './requestQueue';
import {gameActs, GameActs} from './gameActs';
import {playerAccess} from './playerAccess';
import {ReadFailure} from './readFailure';

export type FriendsPermission = 'given' | 'notGiven' | 'beingGiven';

const permissionIn = (
  signInState: SignInState, wanted: Permission
): FriendsPermission => unions.someCaseOf(signInState, {
  signedIn: ({who, isApproving}): FriendsPermission => {
    if (isApproving) return 'beingGiven';
    return permissions.include(who.permissions, wanted) ? 'given' : 'notGiven';
  }
}).orElse('notGiven');

type LichessAddresses = {readonly lichess: string; readonly returnTo: string};

export type PlayerActs = GameActs & FollowedGameActs & ChallengeActs & {
  readonly friendsPermission: (wanted: Permission) => FriendsPermission;
  readonly listsFriends: (leaving: AbortSignal) => Result.Async<FriendList, FriendListFailure | 'signedOut'>;
  readonly lastPlayedWith: (
    friend: string, leaving: AbortSignal
  ) => Result.Async<Maybe<number>, ReadFailure | 'signedOut'>;
  readonly seesFriends: (
    names: readonly string[], leaving: AbortSignal
  ) => Result.Async<FriendPresences, PresenceFailure>;
  readonly findsPlayers: (term: string, leaving: AbortSignal) => Result.Async<readonly string[], SearchFailure>;
  readonly ratesPlayers: (names: readonly string[], leaving: AbortSignal) => Result.Async<RatedPlayers, SearchFailure>;
  readonly followsPlayer: (name: string) => Result.Async<void, FollowFailure | 'signedOut'>;
};

export type PlayerSession = SignInReturn & {
  readonly subscribe: (changed: () => void) => () => void;
  readonly onSignedOut: (heard: () => void) => () => void;
  readonly onSignInEnded: (heard: () => void) => () => void;
  readonly now: () => SignInState;
  readonly signsOut: () => void;
  readonly signsOutToLeave: () => Result.Async<void, never>;
  readonly acts: PlayerActs;
};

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
    now: held.now,
    ...signInReturn({held, browser, lichess, returnTo}),
    signsOut: held.signsOut,
    signsOutToLeave: held.signsOutToLeave,
    acts: {
      ...gameActs({access, crypto: browser.crypto, lichess, lichessRequests}),
      ...followedGameActs({access, learned: held.learned, rest, lichess, lichessRequests}),
      ...challengeActs({access, crypto: browser.crypto, rest, lichess, lichessRequests}),
      friendsPermission: wanted => permissionIn(held.now(), wanted),
      listsFriends: leaving => access.reads<FriendList, FriendListFailure>(({token}) =>
        lichessFriends.list({leaving, lichess, lichessRequests, token})),
      lastPlayedWith: (friend, leaving) => access.reads<Maybe<number>, ReadFailure>(({token, name}) =>
        lichessFriends.lastPlayedWith({friend, leaving, lichess, lichessRequests, token, name})),
      seesFriends: (names, leaving) => lichessFriends.see({names, leaving, lichess, lichessRequests}),
      findsPlayers: (term, leaving) => lichessPlayers.find({term, leaving, lichess, lichessRequests}),
      ratesPlayers: (names, leaving) => lichessPlayers.rate({names, leaving, lichess, lichessRequests}),
      followsPlayer: name => access.sends<void, FollowFailure>(({token}) =>
        lichessFriends.follow({name, lichess, lichessRequests, token}))
    }
  };
};
