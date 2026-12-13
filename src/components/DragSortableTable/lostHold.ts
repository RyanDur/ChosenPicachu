import {Dispatch, PointerEvent} from 'react';
import {captured, Resized, shares, TableAction, TableState, tableActions, tableState} from './model';
import {resizeDispatch} from './resizeDispatch';

const released = (
  dispatchToTable: Dispatch<TableAction>,
  tableNow: () => TableState,
  onColumnResized?: (resized: Resized) => void
) => (table: HTMLTableElement): void => {
  shares.lostHolder(tableState.pointerHolder(tableNow()), captured.stillIn(table))
    .map(lost => resizeDispatch.reporting(dispatchToTable, tableNow, onColumnResized)(
      tableActions.handleReleased(lost.column, lost.pointerId)));
};

const takeOver = (
  dispatchToTable: Dispatch<TableAction>,
  tableNow: () => TableState,
  onColumnResized?: (resized: Resized) => void
) => (event: PointerEvent<HTMLTableElement>): void =>
  released(dispatchToTable, tableNow, onColumnResized)(event.currentTarget);

export const lostHold = {released, takeOver};
