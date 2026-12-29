import {useContext} from 'react';
import {NewGameClock, TheNewGameClock} from './theNewGameClock';

export const useNewGameClock = (): TheNewGameClock => useContext(NewGameClock);
