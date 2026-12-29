import {Dispatch, useContext} from 'react';
import {TableAction} from '../model';
import {DragSortableContext} from './dragSortableContext';

export const useTableDispatch = (): Dispatch<TableAction> => useContext(DragSortableContext).dispatch;
