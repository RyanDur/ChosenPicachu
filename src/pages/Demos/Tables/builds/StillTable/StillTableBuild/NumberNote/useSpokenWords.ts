import {useContext} from 'react';
import {SpokenWords} from './spokenWords';
import {SpokenWordsContext} from './spokenWordsContext';

export const useSpokenWords = (): SpokenWords => useContext(SpokenWordsContext);
