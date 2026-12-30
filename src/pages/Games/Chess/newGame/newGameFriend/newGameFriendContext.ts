import {createContext} from 'react';

export type NewGameFriend = {
  readonly friend: string;
  readonly types: (name: string) => void;
  readonly leavesField: () => void;
};

export const NewGameFriendContext = createContext<NewGameFriend>({
  friend: '',
  types: () => undefined,
  leavesField: () => undefined
});
