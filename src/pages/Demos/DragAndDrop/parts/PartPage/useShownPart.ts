import {useLocation} from 'react-router';
import {ShownPart, shownPart} from '@pages/Demos/shownPart';
import {DragSortPage, dragSortBook} from '../../dragSortBook';

export const useShownPart = (): ShownPart<DragSortPage> => shownPart(dragSortBook.shownAt(useLocation().pathname));
