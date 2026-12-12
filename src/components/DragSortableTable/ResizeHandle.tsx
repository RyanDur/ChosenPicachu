import {FC, FocusEvent, PointerEvent} from 'react';
import {maybe, not} from '@ryandur/sand';
import {useHydrated} from '@components';
import './Table.css';
import {useTableDispatch} from './useTableDispatch';
import {useTableRead} from './useTableRead';
import {TableAction, shares, tableActions, tableReads, tableState} from './model';
import {useHeaderEvents} from './useHeaderEvents';
import {useTableNow} from './useTableNow';

export const ResizeHandle: FC<{column: string}> = ({column}) => {
  const dispatchToTable = useTableDispatch();
  const tableNow = useTableNow();
  const {onColumnResized} = useHeaderEvents();
  const order = useTableRead(tableReads.order);
  const neighbor = useTableRead(tableReads.neighborOfColumn(column));
  const namedShare = useTableRead(tableReads.namedShareOfColumn(column));
  const held = useTableRead(tableReads.columnGripped(column));
  const holder = useTableRead(tableReads.pointerHolder);
  const hydrated = useHydrated();

  const dispatch = (action: TableAction): void => {
    const before = tableNow();
    dispatchToTable(action);
    tableState.resized(before, tableNow())
      .map(resized => maybe(onColumnResized).map(tellResized => tellResized(resized)));
  };

  const awaken = (table: HTMLTableElement): void =>
    dispatch(tableActions.awoken(shares.measuredWidths(order, table), shares.measuredFloors(order, table)));
  const trade = (delta: number): void => dispatch(tableActions.tradedBy(column, neighbor, delta));
  const release = (event: PointerEvent<HTMLElement>): void =>
    dispatch(tableActions.handleReleased(column, event.pointerId));
  const followed = (event: PointerEvent<HTMLElement>): void =>
    dispatch(tableActions.handleDragged(column, neighbor, event.clientX, event.pointerId));

  return <button type="button"
    tabIndex={0}
    disabled={not(hydrated)}
    className="resize-handle borderless unfilled held-bar-after focus-ringed"
    aria-label={shares.resizeLabel(column, namedShare)}
    onFocus={(event: FocusEvent<HTMLElement>) =>
      maybe(event.currentTarget.closest('table')).map(awaken)}
    onKeyDown={shares.resizeArrows(trade)}
    onKeyUp={shares.resizeArrowLifted(() => dispatch(tableActions.arrowLifted(column)))}
    onBlur={() => dispatch(tableActions.handleLeft(column))}
    onMouseDown={event => event.stopPropagation()}
    onPointerDown={(event: PointerEvent<HTMLElement>) => {
      event.stopPropagation();
      event.currentTarget.setPointerCapture(event.pointerId);
      maybe(event.currentTarget.closest('table')).map(table => {
        awaken(table);
        shares.lostHolder(holder, event.pointerId, table)
          .map(lost => dispatch(tableActions.handleReleased(lost.column, lost.pointerId)));
        shares.grippedAt(table.getBoundingClientRect().width, event.clientX)
          .map(grip => dispatch(tableActions.gripped(column, grip, event.pointerId)));
      });
    }}
    onPointerMove={held ? followed : undefined}
    onPointerUp={release}
    onPointerCancel={release}
    onLostPointerCapture={release}/>;
};
