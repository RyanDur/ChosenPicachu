import {createContext} from 'react';
import {asyncFailure, Maybe, nothing, Result} from '@ryandur/sand';
import {KeptSignIn} from './keptSignIn';

export type ThePlayer = {
  readonly signedIn: Maybe<Pick<KeptSignIn, 'name' | 'kept'>>;
  readonly signingIn: boolean;
  readonly justSignedOut: boolean;
  readonly leavesForLichess: (keep: boolean) => Result.Async<void, 'blocked'>;
  readonly signsOut: () => void;
  readonly signsOutOfBoth: () => void;
};

export const ThePlayer = createContext<ThePlayer>({
  signedIn: nothing(),
  signingIn: false,
  justSignedOut: false,
  leavesForLichess: () => asyncFailure('blocked'),
  signsOut: () => undefined,
  signsOutOfBoth: () => undefined
});
