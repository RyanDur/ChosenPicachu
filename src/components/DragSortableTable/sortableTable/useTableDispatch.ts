import {Dispatch, useContext} from 'react';
import {TableAction} from '../model';
import {SortableTableContext} from './sortableTableContext';

export const useTableDispatch = (): Dispatch<TableAction> => useContext(SortableTableContext).dispatch;
