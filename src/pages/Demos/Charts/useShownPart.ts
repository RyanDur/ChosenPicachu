import {useLocation} from 'react-router';
import {Maybe} from '@ryandur/sand';
import {ChartPart, chartsBook} from './charts-book';

export const useShownPart = (): Maybe<ChartPart> => chartsBook.shownAt(useLocation().pathname);
