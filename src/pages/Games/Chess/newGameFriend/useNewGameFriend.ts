import {useContext} from 'react';
import {NewGameFriend, TheNewGameFriend} from './theNewGameFriend';

export const useNewGameFriend = (): TheNewGameFriend => useContext(NewGameFriend);
