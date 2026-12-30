import {Dispatch} from 'react';
import {maybe} from '@ryandur/sand';
import {Resized, TableAction, TableState, columnResizes} from '../model';

const reporting = (
  dispatchToTable: Dispatch<TableAction>,
  tableNow: () => TableState,
  onColumnResized?: (resized: Resized) => void
) => (action: TableAction): void => {
  const before = tableNow();
  dispatchToTable(action);
  columnResizes.finished(before, tableNow()).map(resized => maybe(onColumnResized).map(tell => tell(resized)));
};

export const resizeDispatch = {reporting};
