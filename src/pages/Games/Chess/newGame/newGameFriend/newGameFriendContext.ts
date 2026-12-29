import {createContext} from 'react';

export type NewGameFriend = {
  readonly friend: string;
  readonly types: (name: string) => void;
  readonly leavesTheField: () => void;
};

export const NewGameFriendContext = createContext<NewGameFriend>({
  friend: '',
  types: () => undefined,
  leavesTheField: () => undefined
});
