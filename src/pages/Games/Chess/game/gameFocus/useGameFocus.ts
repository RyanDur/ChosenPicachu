import {useContext} from 'react';
import {GameFocusContext} from './gameFocusContext';

export const useGameFocus = () => useContext(GameFocusContext);
