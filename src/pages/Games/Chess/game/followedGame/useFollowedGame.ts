import {useContext} from 'react';
import {FollowedGame, FollowedGameContext} from './followedGameContext';

export const useFollowedGame = (): FollowedGame => useContext(FollowedGameContext);
