import {useContext} from 'react';
import {OpenGameContext} from './openGameContext';

export const useOpenGame = () => useContext(OpenGameContext);
