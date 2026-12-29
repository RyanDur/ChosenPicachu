import {createContext} from 'react';

export type TheNewGameFriend = {
  readonly friend: string;
  readonly types: (name: string) => void;
  readonly leavesTheField: () => void;
};

export const TheNewGameFriend = createContext<TheNewGameFriend>({
  friend: '',
  types: () => undefined,
  leavesTheField: () => undefined
});
