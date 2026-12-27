import {createContext, ReactNode} from 'react';
import type {FriendAsked} from '../lichess';

type TheChallenge = {
  readonly isAsking: boolean;
  readonly said: string;
  readonly sends: (asked: FriendAsked) => void;
  readonly choosesAnotherGame: () => void;
  readonly choosesAFriend: () => void;
  readonly whenAccepted: (show: (id: string) => ReactNode) => ReactNode;
};

export const TheChallenge = createContext<TheChallenge>({
  isAsking: false, said: '', sends: () => undefined, choosesAnotherGame: () => undefined,
  choosesAFriend: () => undefined, whenAccepted: () => null
});
