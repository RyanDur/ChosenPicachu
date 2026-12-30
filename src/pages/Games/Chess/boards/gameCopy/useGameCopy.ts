import {useContext} from 'react';
import {GameCopyContext} from './gameCopyContext';

export const useGameCopy = () => useContext(GameCopyContext);
