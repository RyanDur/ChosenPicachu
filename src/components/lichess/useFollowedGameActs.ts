import {useContext} from 'react';
import type {FollowedGameActs} from './followedGame';
import {PlayerActsContext} from './playerActsContext';

export const useFollowedGameActs = (): FollowedGameActs => useContext(PlayerActsContext);
