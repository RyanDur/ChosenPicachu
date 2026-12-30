import {useContext} from 'react';
import {SortableTable, SortableTableContext} from './sortableTableContext';

export const useTableMeasures = (): Pick<SortableTable, 'measure' | 'measured'> => {
  const {measure, measured} = useContext(SortableTableContext);
  return {measure, measured};
};
