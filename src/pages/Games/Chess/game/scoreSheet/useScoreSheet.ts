import {useContext} from 'react';
import {ScoreSheetContext} from './scoreSheetContext';

export const useScoreSheet = () => useContext(ScoreSheetContext);
