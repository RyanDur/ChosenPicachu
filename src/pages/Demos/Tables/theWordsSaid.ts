import {createContext} from 'react';
import {WordsSaid, wordsSaid} from './wordsSaid';

export const TheWordsSaid = createContext<WordsSaid>(wordsSaid.noneYet);
