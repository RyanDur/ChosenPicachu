import {useLocation} from 'react-router';
import {Maybe} from '@ryandur/sand';
import {TablePart, tableParts} from './partPages';

export const useShownPart = (): Maybe<TablePart> => tableParts.shownAt(useLocation().pathname);
