import {createContext} from 'react';
import type {IncomingChallenge} from '../lichess';
import {waiting} from './waiting';

export const TheChallengeWaiting = createContext<IncomingChallenge>(waiting.noChallenge);
