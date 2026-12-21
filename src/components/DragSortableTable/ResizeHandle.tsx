import {FC, PointerEvent} from 'react';
import {maybe, not} from '@ryandur/sand';
import {useHydrated} from '@components';
import './Table.css';
import {useTableRead} from './useTableRead';
import {shares, tableActions, tableReads} from './model';
import {useHeaderEvents} from './useHeaderEvents';
import {useResizeDispatch} from './useResizeDispatch';
import {useTableElement} from './useTableElement';
import {lostHold} from './lostHold';
import {useTableDispatch} from './useTableDispatch';
import {useTableNow} from './useTableNow';

export const ResizeHandle: FC<{column: string}> = ({column}) => {
  const {onColumnResized} = useHeaderEvents();
  const dispatch = useResizeDispatch(onColumnResized);
  const dispatchToTable = useTableDispatch();
  const now = useTableNow();
  const order = useTableRead(tableReads.order);
  const neighbor = useTableRead(tableReads.neighborOfColumn(column));
  const namedShare = useTableRead(tableReads.namedShareOfColumn(column));
  const held = useTableRead(tableReads.columnGripped(column));
  const hydrated = useHydrated();
  const table = useTableElement();

  const awaken = (measured: HTMLTableElement): void =>
    dispatch(tableActions.awoken({
      widths: shares.measuredWidths(order, measured),
      floors: shares.measuredFloors(order, measured)
    }));
  const awakened = (): void => {
    maybe(table.current).map(awaken);
  };
  const traded = (delta: number): void => {
    maybe(table.current).map(lostHold.released(dispatchToTable, now, onColumnResized));
    awakened();
    dispatch(tableActions.tradedBy({column, neighbor, delta}));
  };
  const release = (event: PointerEvent<HTMLElement>): void =>
    dispatch(tableActions.handleReleased({column, pointerId: event.pointerId}));
  const followed = (event: PointerEvent<HTMLElement>): void => event.buttons === 0
    ? release(event)
    : dispatch(tableActions.handleDragged({
      column, neighbor, pointerAt: {clientX: event.clientX, pointerId: event.pointerId}
    }));

  return <button type="button"
    tabIndex={0}
    data-resize-handle
    disabled={not(hydrated)}
    className="resize-handle borderless unfilled held-bar-after focus-ringed"
    aria-label={shares.resizeLabel(column, namedShare)}
    onFocus={() => awakened()}
    onKeyDown={shares.resizeArrows(traded)}
    onKeyUp={shares.resizeArrowLifted(() => dispatch(tableActions.arrowLifted({column})))}
    onBlur={() => dispatch(tableActions.handleLeft({column}))}
    onMouseDown={event => event.stopPropagation()}
    onPointerDown={(event: PointerEvent<HTMLElement>) => {
      event.stopPropagation();
      event.currentTarget.setPointerCapture(event.pointerId);
      maybe(table.current).map(measured => {
        awaken(measured);
        shares.grippedAt(measured.getBoundingClientRect().width, event.clientX)
          .map(grip => dispatch(tableActions.gripped({column, grip, pointerId: event.pointerId})));
      });
    }}
    onPointerMove={held ? followed : undefined}
    onPointerUp={release}
    onPointerCancel={release}
    onLostPointerCapture={release}/>;
};
