import {useContext} from 'react';
import {LichessPlayer, PlayerContext} from './playerContext';

export const usePlayer = (): LichessPlayer => useContext(PlayerContext);
