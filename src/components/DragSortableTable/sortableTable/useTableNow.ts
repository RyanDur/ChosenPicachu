import {useContext} from 'react';
import {TableState} from '../model';
import {SortableTableContext} from './sortableTableContext';

export const useTableNow = (): (() => TableState) => useContext(SortableTableContext).now;
