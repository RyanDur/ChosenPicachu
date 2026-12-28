import {Dispatch, createContext} from 'react';
import {DragSort, dragSort} from './dragSort';
import {DragSortChange} from './dragSortChange';

export const dragSorting = createContext<[DragSort, Dispatch<DragSortChange>]>(
  [dragSort.initial({items: []}), () => undefined]
);
