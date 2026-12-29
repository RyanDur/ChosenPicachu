import {useContext} from 'react';
import {TheNewGameFriend} from './theNewGameFriend';

export const useNewGameFriend = (): TheNewGameFriend => useContext(TheNewGameFriend);
