import {useContext} from 'react';
import {TableView} from '../model';
import {SortableTableContext} from './sortableTableContext';

export const useTableRead = <Answer>(read: (view: TableView) => Answer): Answer =>
  read(useContext(SortableTableContext));
