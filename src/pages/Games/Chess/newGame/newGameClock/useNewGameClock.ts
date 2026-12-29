import {useContext} from 'react';
import {TheNewGameClock} from './theNewGameClock';

export const useNewGameClock = (): TheNewGameClock => useContext(TheNewGameClock);
