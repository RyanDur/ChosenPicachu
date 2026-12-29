import {useContext} from 'react';
import {TheFollowedGame} from './theFollowedGame';

export const useFollowedGame = (): TheFollowedGame => useContext(TheFollowedGame);
