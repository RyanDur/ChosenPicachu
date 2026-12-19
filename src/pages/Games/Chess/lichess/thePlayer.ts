import {createContext, ReactNode} from 'react';
import {asyncFailure, Result} from '@ryandur/sand';
import {KeptSignIn} from './keptSignIn';

type Who = Pick<KeptSignIn, 'name' | 'kept'>;

export type ThePlayer = {
  readonly whenSignedIn: (show: (who: Who) => ReactNode) => ReactNode;
  readonly whenSignedOut: (show: () => ReactNode) => ReactNode;
  readonly signingIn: boolean;
  readonly justSignedOut: boolean;
  readonly leavesForLichess: (keep: boolean) => Result.Async<void, 'blocked'>;
  readonly signsOut: () => void;
  readonly signsOutOfBoth: () => void;
};

export const ThePlayer = createContext<ThePlayer>({
  whenSignedIn: () => null,
  whenSignedOut: show => show(),
  signingIn: false,
  justSignedOut: false,
  leavesForLichess: () => asyncFailure('blocked'),
  signsOut: () => undefined,
  signsOutOfBoth: () => undefined
});
