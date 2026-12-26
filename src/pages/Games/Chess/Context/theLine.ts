import {createContext} from 'react';
import {WhereTheLogIs} from './saying';

export type TheLine = {
  readonly typed: string;
  readonly sendWaits: boolean;
  readonly canBeSent: boolean;
  readonly logFollowsTheLine: boolean;
  readonly notSaid: string;
  readonly types: (words: string) => void;
  readonly says: () => void;
  readonly logStopsFollowing: () => void;
  readonly logMoves: (where: WhereTheLogIs) => void;
};

export const TheLine = createContext<TheLine>({
  typed: '', sendWaits: false, canBeSent: false, logFollowsTheLine: false, notSaid: '', types: () => undefined,
  says: () => undefined, logStopsFollowing: () => undefined, logMoves: () => undefined
});
