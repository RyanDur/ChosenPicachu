import {createContext} from 'react';
import type {DeclineReason, IncomingChallenge} from '../lichess';
import {Waiting, waiting} from './waiting';

type TheWaiting = {
  readonly held: Waiting;
  readonly accepts: (challenge: IncomingChallenge) => void;
  readonly declines: (challenge: IncomingChallenge, reason?: DeclineReason) => void;
};

export const TheWaiting = createContext<TheWaiting>({
  held: waiting.initial(''), accepts: () => undefined, declines: () => undefined
});
