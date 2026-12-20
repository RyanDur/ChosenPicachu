import {createContext} from 'react';
import {FriendsKnown, friendsKnown} from './friendsKnown';

type Friends = {
  readonly known: FriendsKnown;
  readonly follow: (name: string) => void;
  readonly searchFor: (words: string) => void;
};

export const TheFriends = createContext<Friends>({
  known: friendsKnown.atFirst(''), follow: () => undefined, searchFor: () => undefined
});
