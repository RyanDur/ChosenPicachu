import {useContext} from 'react';
import {TableView} from '../model';
import {DragSortableContext} from './dragSortableContext';

export const useTableRead = <Answer>(read: (view: TableView) => Answer): Answer =>
  read(useContext(DragSortableContext));
