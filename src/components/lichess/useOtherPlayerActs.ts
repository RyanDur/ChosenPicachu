import {useContext} from 'react';
import type {OtherPlayerActs} from './otherPlayers';
import {PlayerActsContext} from './playerActsContext';

export const useOtherPlayerActs = (): OtherPlayerActs => useContext(PlayerActsContext);
