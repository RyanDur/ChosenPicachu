import {createContext} from 'react';
import {WordsSaid, wordsSaid} from './wordsSaid';

export const WordsSaidContext = createContext<WordsSaid>(wordsSaid.noneYet);
