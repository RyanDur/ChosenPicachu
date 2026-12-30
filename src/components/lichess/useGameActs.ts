import {useContext} from 'react';
import type {GameActs} from './gameActs';
import {PlayerActsContext} from './playerActsContext';

export const useGameActs = (): GameActs => useContext(PlayerActsContext);
