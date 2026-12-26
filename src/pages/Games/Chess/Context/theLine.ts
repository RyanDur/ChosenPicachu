import {createContext} from 'react';

export type TheLine = {
  readonly typed: string;
  readonly sendWaits: boolean;
  readonly canBeSent: boolean;
  readonly linesSent: number;
  readonly notSaid: string;
  readonly types: (words: string) => void;
  readonly says: () => void;
};

export const TheLine = createContext<TheLine>({
  typed: '', sendWaits: false, canBeSent: false, linesSent: 0, notSaid: '', types: () => undefined, says: () => undefined
});
