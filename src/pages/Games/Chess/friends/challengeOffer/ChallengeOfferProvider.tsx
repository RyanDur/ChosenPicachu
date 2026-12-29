import {FC, PropsWithChildren} from 'react';
import {ChallengeOfferContext} from './challengeOfferContext';

type ChallengeOfferProviderProps = PropsWithChildren<{readonly onChallenged: () => void}>;

export const ChallengeOfferProvider: FC<ChallengeOfferProviderProps> = ({onChallenged, children}) =>
  <ChallengeOfferContext.Provider value={{whenOffered: show => show(onChallenged)}}>
    {children}</ChallengeOfferContext.Provider>;
