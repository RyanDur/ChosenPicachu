import {createContext} from 'react';
import type {IncomingChallenge} from '@components/lichess/challenges';
import {challengeInbox} from '../../challengeInbox';

export const WaitingChallengeContext = createContext<IncomingChallenge>(challengeInbox.noChallenge);
