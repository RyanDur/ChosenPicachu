import {createContext} from 'react';

export type TheLine = {
  readonly typed: string;
  readonly sendWaits: boolean;
  readonly canBeSent: boolean;
  readonly isFollowed: boolean;
  readonly notSaid: string;
  readonly types: (words: string) => void;
  readonly says: () => void;
  readonly endsTheFollow: () => void;
};

export const TheLine = createContext<TheLine>({
  typed: '', sendWaits: false, canBeSent: false, isFollowed: false, notSaid: '', types: () => undefined,
  says: () => undefined, endsTheFollow: () => undefined
});
