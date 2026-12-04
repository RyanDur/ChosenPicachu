import {useLocation} from 'react-router';
import {Maybe} from '@ryandur/sand';
import {DragSortPage, dragSortBook} from '../drag-sort-book';

export const useShownPart = (): Maybe<DragSortPage> => dragSortBook.shownAt(useLocation().pathname);
