import {createContext} from 'react';

export type TheLine = {
  readonly typed: string;
  readonly isOut: boolean;
  readonly notSaid: string;
  readonly types: (words: string) => void;
  readonly says: () => void;
};

export const TheLine = createContext<TheLine>({
  typed: '', isOut: false, notSaid: '', types: () => undefined, says: () => undefined
});
