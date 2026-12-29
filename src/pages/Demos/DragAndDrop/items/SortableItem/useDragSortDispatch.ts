import {Dispatch, useContext} from 'react';
import {DragSortChange} from '../../dragSortChange';
import {DragSortContext} from '../../dragSortContext';

export const useDragSortDispatch = (): Dispatch<DragSortChange> => useContext(DragSortContext)[1];
