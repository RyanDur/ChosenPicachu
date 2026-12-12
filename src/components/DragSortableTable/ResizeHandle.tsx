import {FC, FocusEvent, PointerEvent} from 'react';
import {maybe, not} from '@ryandur/sand';
import {useHydrated} from '@components';
import './Table.css';
import {useTableRead} from './useTableRead';
import {shares, tableActions, tableReads} from './model';
import {useHeaderEvents} from './useHeaderEvents';
import {useResizeDispatch} from './useResizeDispatch';

export const ResizeHandle: FC<{column: string}> = ({column}) => {
  const dispatch = useResizeDispatch(useHeaderEvents().onColumnResized);
  const order = useTableRead(tableReads.order);
  const neighbor = useTableRead(tableReads.neighborOfColumn(column));
  const namedShare = useTableRead(tableReads.namedShareOfColumn(column));
  const held = useTableRead(tableReads.columnGripped(column));
  const hydrated = useHydrated();

  const awaken = (table: HTMLTableElement): void =>
    dispatch(tableActions.awoken(shares.measuredWidths(order, table), shares.measuredFloors(order, table)));
  const awakenFrom = (handle: HTMLElement): void => {
    maybe(handle.closest('table')).map(awaken);
  };
  const tradeFrom = (handle: HTMLElement) => (delta: number): void => {
    awakenFrom(handle);
    dispatch(tableActions.tradedBy(column, neighbor, delta));
  };
  const release = (event: PointerEvent<HTMLElement>): void =>
    dispatch(tableActions.handleReleased(column, event.pointerId));
  const followed = (event: PointerEvent<HTMLElement>): void => event.buttons === 0
    ? release(event)
    : dispatch(tableActions.handleDragged(column, neighbor, event.clientX, event.pointerId));

  return <button type="button"
    tabIndex={0}
    data-resize-handle
    disabled={not(hydrated)}
    className="resize-handle borderless unfilled held-bar-after focus-ringed"
    aria-label={shares.resizeLabel(column, namedShare)}
    onFocus={(event: FocusEvent<HTMLElement>) => awakenFrom(event.currentTarget)}
    onKeyDown={event => shares.resizeArrows(tradeFrom(event.currentTarget))(event)}
    onKeyUp={shares.resizeArrowLifted(() => dispatch(tableActions.arrowLifted(column)))}
    onBlur={() => dispatch(tableActions.handleLeft(column))}
    onMouseDown={event => event.stopPropagation()}
    onPointerDown={(event: PointerEvent<HTMLElement>) => {
      event.stopPropagation();
      event.currentTarget.setPointerCapture(event.pointerId);
      maybe(event.currentTarget.closest('table')).map(table => {
        awaken(table);
        shares.grippedAt(table.getBoundingClientRect().width, event.clientX)
          .map(grip => dispatch(tableActions.gripped(column, grip, event.pointerId)));
      });
    }}
    onPointerMove={held ? followed : undefined}
    onPointerUp={release}
    onPointerCancel={release}
    onLostPointerCapture={release}/>;
};
