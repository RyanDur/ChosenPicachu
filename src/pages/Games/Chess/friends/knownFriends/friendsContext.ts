import {createContext} from 'react';
import {FriendsKnown, friendsKnown} from './friendsKnown';

type HeldFriends = {
  readonly known: FriendsKnown;
  readonly typed: string;
  readonly search: string;
  readonly isWritten: boolean;
  readonly page: number;
  readonly follow: (name: string) => void;
  readonly types: (words: string) => void;
  readonly leavesTheSearch: () => void;
};

export const FriendsContext = createContext<HeldFriends>({
  known: friendsKnown.atFirst(), typed: '', search: '', isWritten: true, page: 1,
  follow: () => undefined, types: () => undefined, leavesTheSearch: () => undefined
});
