import {createContext, ReactNode} from 'react';
import {asyncFailure, Maybe, nothing, Result} from '@ryandur/sand';
import {KeptSignIn, DepartureFailure, FriendsAccess, FriendsPermission} from './signIn';
import type {GameActs} from './gameActs';

type PlayerIdentity = Pick<KeptSignIn, 'name' | 'kept'>;

export type LichessPlayer = Pick<GameActs, 'playsMove' | 'resignsGame' | 'agreesToDraw' | 'declinesDraw'> & {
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
  playsMove: () => asyncFailure('signedOut'),
  resignsGame: () => asyncFailure('signedOut'),
  agreesToDraw: () => asyncFailure('signedOut'),
  declinesDraw: () => asyncFailure('signedOut'),
  signsOut: () => undefined,
  signsOutOfBoth: () => undefined
});
