import {Dispatch, PointerEvent} from 'react';
import {Maybe, nothing, some} from '@ryandur/sand';
import {Resized, TableAction, TableState, tableActions, tableState} from './model';
import {captured} from './captured';
import {resizeDispatch} from './resizeDispatch';

const lostHolder = <Holder>(holder: Maybe<Holder>, stillCaptured: (held: Holder) => boolean): Maybe<Holder> =>
  holder.mBind(held => stillCaptured(held) ? nothing() : some(held));

const released = (
  dispatchToTable: Dispatch<TableAction>,
  tableNow: () => TableState,
  onColumnResized?: (resized: Resized) => void
) => (table: HTMLTableElement): void => {
  lostHolder(tableState.pointerHolder(tableNow()), captured.stillIn(table))
    .map(lost => resizeDispatch.reporting(dispatchToTable, tableNow, onColumnResized)(
      tableActions.handleReleased({column: lost.column, pointerId: lost.pointerId})));
};

const takeOver = (
  dispatchToTable: Dispatch<TableAction>,
  tableNow: () => TableState,
  onColumnResized?: (resized: Resized) => void
) => (event: PointerEvent<HTMLTableElement>): void =>
  released(dispatchToTable, tableNow, onColumnResized)(event.currentTarget);

export const lostHold = {released, takeOver};
