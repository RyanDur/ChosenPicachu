import {createContext, ReactNode} from 'react';

type ChallengeOffered = {
  readonly whenOffered: (show: (onChallenged: () => void) => ReactNode) => ReactNode;
};

export const TheFriendsChallenged = createContext<ChallengeOffered>({whenOffered: () => null});
