import {createContext} from 'react';
import type {IncomingChallenge} from '../lichess';
import {waiting} from './waiting';

export const TheWaitingChallenge = createContext<IncomingChallenge>(waiting.noChallenge);
