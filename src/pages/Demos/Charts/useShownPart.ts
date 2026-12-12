import {useLocation} from 'react-router';
import {Maybe} from '@ryandur/sand';
import {ChartPage, chartsBook} from './charts-book';

export const useShownPart = (): Maybe<ChartPage> => chartsBook.shownAt(useLocation().pathname);
