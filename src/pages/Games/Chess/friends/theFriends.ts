import {createContext} from 'react';
import {FriendsKnown, friendsKnown} from './friendsKnown';

export const TheFriends = createContext<FriendsKnown>(friendsKnown.nothingKnown(''));
