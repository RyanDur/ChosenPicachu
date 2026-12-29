import {useContext} from 'react';
import {DragSortable, DragSortableContext} from './dragSortableContext';

export const useTableMeasures = (): Pick<DragSortable, 'measure' | 'measured'> => {
  const {measure, measured} = useContext(DragSortableContext);
  return {measure, measured};
};
