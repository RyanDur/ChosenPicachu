import {useContext} from 'react';
import {TableState} from '../model';
import {DragSortableContext} from './dragSortableContext';

export const useTableNow = (): (() => TableState) => useContext(DragSortableContext).now;
