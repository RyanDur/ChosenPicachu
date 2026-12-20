import {createContext, ReactNode} from 'react';
import {asyncFailure, Maybe, nothing, Result} from '@ryandur/sand';
import {StartedGame, WhyNotStarted} from './computerGame';
import {KeptSignIn} from './keptSignIn';
import {GameAsked} from './playerSignIn';
import {WhyNotLeft} from './roundTrip';

type Who = Pick<KeptSignIn, 'name' | 'kept'>;

export type ThePlayer = {
  readonly signedInAs: () => Maybe<string>;
  readonly onSignedOut: (heard: () => void) => () => void;
  readonly whenSignedIn: (show: (who: Who) => ReactNode) => ReactNode;
  readonly whenSigningIn: (show: () => ReactNode) => ReactNode;
  readonly whenSignedOut: (show: (signedOut: {readonly justNow: boolean}) => ReactNode) => ReactNode;
  readonly leavesForLichess: (keep: boolean) => Result.Async<void, WhyNotLeft>;
  readonly startsComputerGame: (asked: GameAsked) => Result.Async<StartedGame, WhyNotStarted>;
  readonly signsOut: () => void;
  readonly signsOutOfBoth: () => void;
};

export const ThePlayer = createContext<ThePlayer>({
  signedInAs: nothing,
  onSignedOut: () => () => undefined,
  whenSignedIn: () => null,
  whenSigningIn: () => null,
  whenSignedOut: show => show({justNow: false}),
  leavesForLichess: () => asyncFailure('blocked'),
  startsComputerGame: () => asyncFailure('signInEnded'),
  signsOut: () => undefined,
  signsOutOfBoth: () => undefined
});
