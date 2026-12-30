import {useContext} from 'react';
import {DragSort} from './dragSort';
import {DragSortContext} from './dragSortContext';

export const useDragSort = (): DragSort => useContext(DragSortContext)[0];
