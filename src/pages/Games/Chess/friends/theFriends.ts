import {createContext} from 'react';
import {FriendsKnown, friendsKnown} from './friendsKnown';

type Friends = {
  readonly known: FriendsKnown;
  readonly typed: string;
  readonly search: string;
  readonly isWritten: boolean;
  readonly page: number;
  readonly follow: (name: string) => void;
  readonly types: (words: string) => void;
  readonly leavesTheSearch: () => void;
  readonly wantsTheList: () => void;
};

export const TheFriends = createContext<Friends>({
  known: friendsKnown.atFirst(''), typed: '', search: '', isWritten: true, page: 1,
  follow: () => undefined, types: () => undefined, leavesTheSearch: () => undefined, wantsTheList: () => undefined
});
