import {createContext} from 'react';
import type {FriendAsked} from '../lichess';
import {Challenge, challenges} from './challenges';

type TheChallenge = {
  readonly challenge: Challenge;
  readonly sends: (asked: FriendAsked) => void;
};

export const TheChallenge = createContext<TheChallenge>({challenge: challenges.initial(''), sends: () => undefined});
