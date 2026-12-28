import {useContext} from 'react';
import {DragSort} from './dragSort';
import {dragSorting} from './dragSorting';

export const useDragSort = (): DragSort => useContext(dragSorting)[0];
