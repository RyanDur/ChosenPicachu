import {Maybe, Result} from '@ryandur/sand';
import type {PlayerAccess} from '../playerAccess';
import type {LichessRequest} from '../playerRequest';
import type {ReadFailure} from '../readFailure';
import {FollowFailure, lichessFollows} from './lichessFollows';
import {FriendList, FriendListFailure, lichessFriends} from './lichessFriends';
import {lichessPlayers, RatedPlayers, SearchFailure} from './lichessPlayers';
import {FriendPresences, lichessPresences, PresenceFailure} from './lichessPresences';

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

type OtherPlayerNeeds = LichessRequest & {
  readonly access: Pick<PlayerAccess, 'sends' | 'reads'>;
};

export const otherPlayerActs = ({access, ...request}: OtherPlayerNeeds): OtherPlayerActs => ({
  listsFriends: leaving => access.reads<FriendList, FriendListFailure>(({token}) =>
    lichessFriends.list({leaving, ...request, token})),
  lastPlayedWith: (friend, leaving) => access.reads<Maybe<number>, ReadFailure>(({token, name}) =>
    lichessFriends.lastPlayedWith({friend, leaving, ...request, token, name})),
  seesFriends: (names, leaving) => lichessPresences.see({names, leaving, ...request}),
  findsPlayers: (term, leaving) => lichessPlayers.find({term, leaving, ...request}),
  ratesPlayers: (names, leaving) => lichessPlayers.rate({names, leaving, ...request}),
  followsPlayer: name => access.sends<void, FollowFailure>(({token}) =>
    lichessFollows.send({name, ...request, token}))
});
