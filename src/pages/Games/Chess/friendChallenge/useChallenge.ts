import {useContext} from 'react';
import {ChallengeContext} from './challengeContext';

export const useChallenge = () => useContext(ChallengeContext);
