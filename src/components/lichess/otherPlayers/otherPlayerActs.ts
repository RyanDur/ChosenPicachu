import {Maybe, Result} from '@ryandur/sand';
import {unions} from '@components/unions';
import type {PlayerAccess} from '../playerAccess';
import type {PlayerRequest} from '../playerRequest';
import type {ReadFailure} from '../readFailure';
import {type HeldSignIn, type Permission, permissions, type SignInState} from '../signIn';
import {
  FollowFailure, FriendList, FriendListFailure, FriendPresences, lichessFriends, PresenceFailure
} from './lichessFriends';
import {lichessPlayers, RatedPlayers, SearchFailure} from './lichessPlayers';

export type FriendsPermission = 'given' | 'notGiven' | 'beingGiven';

export type OtherPlayerActs = {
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

type OtherPlayerNeeds = Omit<PlayerRequest, 'token'> & {
  readonly access: Pick<PlayerAccess, 'sends' | 'reads'>;
  readonly now: HeldSignIn['now'];
};

const permissionIn = (
  signInState: SignInState, wanted: Permission
): FriendsPermission => unions.someCaseOf(signInState, {
  signedIn: ({who, isApproving}): FriendsPermission => {
    if (isApproving) return 'beingGiven';
    return permissions.include(who.permissions, wanted) ? 'given' : 'notGiven';
  }
}).orElse('notGiven');

export const otherPlayerActs = ({access, now, lichess, lichessRequests}: OtherPlayerNeeds): OtherPlayerActs => ({
  friendsPermission: wanted => permissionIn(now(), wanted),
  listsFriends: leaving => access.reads<FriendList, FriendListFailure>(({token}) =>
    lichessFriends.list({leaving, lichess, lichessRequests, token})),
  lastPlayedWith: (friend, leaving) => access.reads<Maybe<number>, ReadFailure>(({token, name}) =>
    lichessFriends.lastPlayedWith({friend, leaving, lichess, lichessRequests, token, name})),
  seesFriends: (names, leaving) => lichessFriends.see({names, leaving, lichess, lichessRequests}),
  findsPlayers: (term, leaving) => lichessPlayers.find({term, leaving, lichess, lichessRequests}),
  ratesPlayers: (names, leaving) => lichessPlayers.rate({names, leaving, lichess, lichessRequests}),
  followsPlayer: name => access.sends<void, FollowFailure>(({token}) =>
    lichessFriends.follow({name, lichess, lichessRequests, token}))
});
