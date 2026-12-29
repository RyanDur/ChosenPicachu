import {useContext} from 'react';
import {NewGameFriend, NewGameFriendContext} from './newGameFriendContext';

export const useNewGameFriend = (): NewGameFriend => useContext(NewGameFriendContext);
