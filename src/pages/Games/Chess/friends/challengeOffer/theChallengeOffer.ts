import {createContext, ReactNode} from 'react';

type ChallengeOffer = {
  readonly whenOffered: (show: (onChallenged: () => void) => ReactNode) => ReactNode;
};

export const TheChallengeOffer = createContext<ChallengeOffer>({whenOffered: () => null});
