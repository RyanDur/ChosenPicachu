import {createContext} from 'react';
import {FriendBook, friendBook} from './friendBook';

type HeldFriends = {
  readonly known: FriendBook;
  readonly typed: string;
  readonly search: string;
  readonly isWritten: boolean;
  readonly page: number;
  readonly follow: (name: string) => void;
  readonly types: (words: string) => void;
  readonly leavesTheSearch: () => void;
};

export const FriendsContext = createContext<HeldFriends>({
  known: friendBook.atFirst(), typed: '', search: '', isWritten: true, page: 1,
  follow: () => undefined, types: () => undefined, leavesTheSearch: () => undefined
});
