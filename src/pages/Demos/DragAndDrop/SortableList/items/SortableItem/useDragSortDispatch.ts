import {Dispatch, useContext} from 'react';
import {DragSortChange, DragSortContext} from '../../../dragSort';

export const useDragSortDispatch = (): Dispatch<DragSortChange> => useContext(DragSortContext)[1];
