import {createContext, ReactNode} from 'react';
import {asyncFailure, Maybe, nothing, Result} from '@ryandur/sand';
import {KeptSignIn, DepartureFailure, FriendsAccess, FriendsPermission} from './signIn';
import type {PlayerActs} from './playerSession';

type PlayerIdentity = Pick<KeptSignIn, 'name' | 'kept'>;

export type LichessPlayer = PlayerActs & {
  readonly signedInAs: () => Maybe<string>;
  readonly friendsPermission: (wanted: FriendsAccess) => FriendsPermission;
  readonly onSignedOut: (heard: () => void) => () => void;
  readonly whenSignedIn: (show: (who: PlayerIdentity) => ReactNode) => ReactNode;
  readonly whenSigningIn: (show: () => ReactNode) => ReactNode;
  readonly whenSignedOut: (show: (signedOut: {readonly justNow: boolean}) => ReactNode) => ReactNode;
  readonly leavesForLichess: (keep: boolean) => Result.Async<void, DepartureFailure>;
  readonly signsOut: () => void;
  readonly signsOutOfBoth: () => void;
};

export const PlayerContext = createContext<LichessPlayer>({
  signedInAs: nothing,
  friendsPermission: () => 'notGiven',
  onSignedOut: () => () => undefined,
  whenSignedIn: () => null,
  whenSigningIn: () => null,
  whenSignedOut: show => show({justNow: false}),
  leavesForLichess: () => asyncFailure('blocked'),
  startsComputerGame: () => asyncFailure('signedOut'),
  playsMove: () => asyncFailure('signedOut'),
  resignsGame: () => asyncFailure('signedOut'),
  agreesToDraw: () => asyncFailure('signedOut'),
  declinesDraw: () => asyncFailure('signedOut'),
  saysInGame: () => asyncFailure('signedOut'),
  followsGame: () => () => undefined,
  readsWaitingChat: () => () => undefined,
  hearsChallenges: () => () => undefined,
  acceptsChallenge: () => asyncFailure('signedOut'),
  declinesChallenge: () => asyncFailure('signedOut'),
  challengesFriend: () => () => undefined,
  listsGames: () => asyncFailure('signedOut'),
  listsFriends: () => asyncFailure('signedOut'),
  lastPlayedWith: () => asyncFailure('signedOut'),
  seesFriends: () => asyncFailure('silent'),
  findsPlayers: () => asyncFailure('silent'),
  ratesPlayers: () => asyncFailure('silent'),
  followsPlayer: () => asyncFailure('signedOut'),
  signsOut: () => undefined,
  signsOutOfBoth: () => undefined
});
