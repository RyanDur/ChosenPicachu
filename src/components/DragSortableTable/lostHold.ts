import {Dispatch, PointerEvent} from 'react';
import {captured, Resized, shares, TableAction, TableState, tableActions, tableState} from './model';
import {resizeDispatch} from './resizeDispatch';

const takeOver = (
  dispatchToTable: Dispatch<TableAction>,
  tableNow: () => TableState,
  onColumnResized?: (resized: Resized) => void
) => (event: PointerEvent<HTMLTableElement>): void => {
  shares.lostHolder(tableState.pointerHolder(tableNow()), captured.stillIn(event.currentTarget))
    .map(lost => resizeDispatch.reporting(dispatchToTable, tableNow, onColumnResized)(
      tableActions.handleReleased(lost.column, lost.pointerId)));
};

export const lostHold = {takeOver};
