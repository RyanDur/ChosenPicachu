import {useContext} from 'react';
import {NewGameClock, NewGameClockContext} from './newGameClockContext';

export const useNewGameClock = (): NewGameClock => useContext(NewGameClockContext);
