import {Maybe, Result} from '@ryandur/sand';
import type {PlayerAccess} from '../playerAccess';
import type {PlayerRequest} from '../playerRequest';
import type {ReadFailure} from '../readFailure';
import {
  FollowFailure, FriendList, FriendListFailure, FriendPresences, lichessFriends, PresenceFailure
} from './lichessFriends';
import {lichessPlayers, RatedPlayers, SearchFailure} from './lichessPlayers';

export type OtherPlayerActs = {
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
};

export const otherPlayerActs = ({access, lichess, lichessRequests}: OtherPlayerNeeds): OtherPlayerActs => ({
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
