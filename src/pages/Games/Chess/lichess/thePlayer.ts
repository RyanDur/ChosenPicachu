import {createContext} from 'react';
import {asyncFailure, Maybe, nothing, Result} from '@ryandur/sand';

export type ThePlayer = {
  readonly name: Maybe<string>;
  readonly signingIn: boolean;
  readonly leavesForLichess: (keep: boolean) => Result.Async<void, 'blocked'>;
};

export const ThePlayer = createContext<ThePlayer>({
  name: nothing(),
  signingIn: false,
  leavesForLichess: () => asyncFailure('blocked')
});
