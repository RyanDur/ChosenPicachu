import {createContext} from 'react';
import type {IncomingChallenge} from '@components/lichess/challenges';
import {waiting} from '../../waiting';

export const WaitingChallengeContext = createContext<IncomingChallenge>(waiting.noChallenge);
