import {createContext} from 'react';

export type TheLine = {
  readonly typed: string;
  readonly sendWaits: boolean;
  readonly canBeSent: boolean;
  readonly logFollowsTheLine: boolean;
  readonly notSaid: string;
  readonly types: (words: string) => void;
  readonly says: () => void;
  readonly logStopsFollowing: () => void;
};

export const TheLine = createContext<TheLine>({
  typed: '', sendWaits: false, canBeSent: false, logFollowsTheLine: false, notSaid: '', types: () => undefined,
  says: () => undefined, logStopsFollowing: () => undefined
});
