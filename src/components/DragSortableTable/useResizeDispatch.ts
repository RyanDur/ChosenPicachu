import {maybe} from '@ryandur/sand';
import {Resized, TableAction, tableState} from './model';
import {useTableDispatch} from './useTableDispatch';
import {useTableNow} from './useTableNow';

export const useResizeDispatch = (onColumnResized?: (resized: Resized) => void): (action: TableAction) => void => {
  const dispatchToTable = useTableDispatch();
  const tableNow = useTableNow();
  return action => {
    const before = tableNow();
    dispatchToTable(action);
    tableState.resized(before, tableNow()).map(resized => maybe(onColumnResized).map(tell => tell(resized)));
  };
};
