import {Dispatch, useContext} from 'react';
import {DragSortChange} from '../../dragSortChange';
import {dragSorting} from '../../dragSorting';

export const useDragSortDispatch = (): Dispatch<DragSortChange> => useContext(dragSorting)[1];
