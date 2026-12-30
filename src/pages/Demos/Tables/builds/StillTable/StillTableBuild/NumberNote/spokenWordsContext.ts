import {createContext} from 'react';
import {SpokenWords, spokenWords} from './spokenWords';

export const SpokenWordsContext = createContext<SpokenWords>(spokenWords.noneYet);
