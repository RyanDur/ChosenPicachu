import {useContext} from 'react';
import {TableContext, tableContexts} from './tableContexts';

export const useTableMeasures = (): Pick<TableContext, 'measure' | 'measured'> => {
  const {measure, measured} = useContext(tableContexts.State);
  return {measure, measured};
};
