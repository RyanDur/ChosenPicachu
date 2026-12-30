import {useContext} from 'react';
import type {ChallengeActs} from './challenges';
import {PlayerActsContext} from './playerActsContext';

export const useChallengeActs = (): ChallengeActs => useContext(PlayerActsContext);
