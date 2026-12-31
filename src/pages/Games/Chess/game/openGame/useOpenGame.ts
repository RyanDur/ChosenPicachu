import {useContext} from 'react';
import {GameInPlay, OpenGameContext} from './openGameContext';

export const useOpenGame = (): GameInPlay => useContext(OpenGameContext);
