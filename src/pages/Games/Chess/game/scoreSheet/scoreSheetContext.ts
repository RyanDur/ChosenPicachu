import {createContext} from 'react';
import {scoreSheet} from '@components/chess/scoreSheet';

export const ScoreSheetContext = createContext(scoreSheet.of([]));
