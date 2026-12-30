import {createContext, ReactNode} from 'react';
import type {ChallengeTerms} from '@components/lichess/challenges';

type HeldChallenge = {
  readonly isAsking: boolean;
  readonly said: string;
  readonly sends: (terms: ChallengeTerms) => void;
  readonly choosesAnotherGame: () => void;
  readonly choosesFriend: () => void;
  readonly whenAccepted: (show: (id: string) => ReactNode) => ReactNode;
};

export const ChallengeContext = createContext<HeldChallenge>({
  isAsking: false, said: '', sends: () => undefined, choosesAnotherGame: () => undefined,
  choosesFriend: () => undefined, whenAccepted: () => null
});
