import {createContext} from 'react';

export type TheLine = {
  readonly typed: string;
  readonly sendWaits: boolean;
  readonly canBeSent: boolean;
  readonly notSaid: string;
  readonly types: (words: string) => void;
  readonly says: () => void;
};

export const TheLine = createContext<TheLine>({
  typed: '', sendWaits: false, canBeSent: false, notSaid: '', types: () => undefined,
  says: () => undefined
});
