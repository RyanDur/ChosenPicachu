import {useLocation} from 'react-router';
import {ShownPart, shownPart} from '@pages/Demos/part';
import {DragSortPage, dragSortBook} from '../../dragSortBook';

export const useShownPart = (): ShownPart<DragSortPage> => shownPart(dragSortBook.shownAt(useLocation().pathname));
