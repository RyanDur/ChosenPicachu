import {FC, PointerEvent, useCallback, useLayoutEffect, useState} from 'react';
import {maybe, not, nothing, some} from '@ryandur/sand';
import {useHydrated} from '@components';
import './Table.css';
import {useTableRead} from './useTableRead';
import {measures, shares, tableActions, tableReads, tableState} from './model';
import {useHeaderEvents} from './useHeaderEvents';
import {useResizeDispatch} from './useResizeDispatch';
import {useTableElement} from './useTableElement';
import {useTableNow} from './useTableNow';
import {useTableMeasures} from './useTableMeasures';
import {selfMeasures} from './measuring';

export const ResizeHandle: FC<{column: string}> = ({column}) => {
  const {onColumnResized} = useHeaderEvents();
  const dispatch = useResizeDispatch(onColumnResized);
  const now = useTableNow();
  const order = useTableRead(tableReads.order);
  const neighbor = useTableRead(tableReads.neighborOfColumn(column));
  const namedShare = useTableRead(tableReads.namedShareOfColumn(column));
  const held = useTableRead(tableReads.columnGripped(column));
  const hydrated = useHydrated();
  const table = useTableElement();
  const {measure, measured} = useTableMeasures();
  const [handle, setHandle] = useState<HTMLButtonElement | null>(null);
  const ownHandle = useCallback((own: HTMLButtonElement) => {
    setHandle(own);
    const unwatched = selfMeasures.watched(own, () => measure(selfMeasures.resizeControl(column, own)));
    return () => {
      unwatched();
      setHandle(null);
    };
  }, [measure, column]);

  useLayoutEffect(() => {
    maybe(handle).mBind(own => tableState.pointerHolder(now()).mBind(holder =>
      holder.column === column && not(own.hasPointerCapture(holder.pointerId)) ? some(holder) : nothing()))
      .map(lost => dispatch(tableActions.handleReleased({column, pointerId: lost.pointerId})));
  }, [order, handle, now, column, dispatch]);

  const awakened = (): void => {
    measures.widths(measured(), order).mBind(widths => measures.floors(measured(), order)
      .map(floors => dispatch(tableActions.awoken({widths, floors}))));
  };
  const traded = (delta: number): void => {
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

  return <button ref={ownHandle} type="button"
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
      awakened();
      maybe(table.current).mBind(own => shares.grippedAt(own.getBoundingClientRect().width, event.clientX))
        .map(grip => dispatch(tableActions.gripped({column, grip, pointerId: event.pointerId})));
    }}
    onPointerMove={held ? followed : undefined}
    onPointerUp={release}
    onPointerCancel={release}
    onLostPointerCapture={release}/>;
};
