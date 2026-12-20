import {createContext, ReactNode} from 'react';
import type {FriendAsked} from '../lichess';
import {Challenge, challenges} from './challenges';

type TheChallenge = {
  readonly challenge: Challenge;
  readonly sends: (asked: FriendAsked) => void;
  readonly choosesAnotherGame: () => void;
  readonly choosesAFriend: () => void;
  readonly whenAccepted: (show: (id: string) => ReactNode) => ReactNode;
};

export const TheChallenge = createContext<TheChallenge>({
  challenge: challenges.initial(''), sends: () => undefined, choosesAnotherGame: () => undefined,
  choosesAFriend: () => undefined, whenAccepted: () => null
});
