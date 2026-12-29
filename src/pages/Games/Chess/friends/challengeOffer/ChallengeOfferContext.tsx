import {FC, PropsWithChildren} from 'react';
import {TheChallengeOffer} from './theChallengeOffer';

type ChallengeOfferContextProps = PropsWithChildren<{readonly onChallenged: () => void}>;

export const ChallengeOfferContext: FC<ChallengeOfferContextProps> = ({onChallenged, children}) =>
  <TheChallengeOffer.Provider value={{whenOffered: show => show(onChallenged)}}>
    {children}</TheChallengeOffer.Provider>;
