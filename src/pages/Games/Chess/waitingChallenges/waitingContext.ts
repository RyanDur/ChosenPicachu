import {createContext} from 'react';
import type {DeclineReason, IncomingChallenge} from '@components/lichess/challenges';
import {Waiting, waiting} from './waiting';

type HeldWaiting = {
  readonly held: Waiting;
  readonly accepts: (challenge: IncomingChallenge) => void;
  readonly declines: (challenge: IncomingChallenge, reason?: DeclineReason) => void;
};

export const WaitingContext = createContext<HeldWaiting>({
  held: waiting.initial(), accepts: () => undefined, declines: () => undefined
});
