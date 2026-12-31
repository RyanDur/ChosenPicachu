import {FC, PointerEvent, useCallback, useEffectEvent, useLayoutEffect, useState} from 'react';
import {maybe, not, nothing, some} from '@ryandur/sand';
import {useHydration} from '@components';
import '../Table.css';
import {useTableRead, useHeaderEvents, useTableNow, useTableMeasures} from '../sortableTable';
import {measures, shares, tableActions, tableReads, columnResizes} from '../model';
import {useResizeDispatch} from './useResizeDispatch';
import {selfMeasures} from '../measurement';

export const ResizeHandle: FC<{column: string}> = ({column}) => {
  const {onColumnResized} = useHeaderEvents();
  const dispatch = useResizeDispatch(onColumnResized);
  const now = useTableNow();
  const order = useTableRead(tableReads.order);
  const neighbor = useTableRead(tableReads.neighborOfColumn(column));
  const namedShare = useTableRead(tableReads.namedShareOfColumn(column));
  const held = useTableRead(tableReads.columnGripped(column));
  const hydrated = useHydration();
  const {measure, measured} = useTableMeasures();
  const [resizeButton, setResizeButton] = useState<HTMLButtonElement | null>(null);
  const keepResizeButton = useCallback((button: HTMLButtonElement) => {
    setResizeButton(button);
    const unwatched = selfMeasures.watched(button, () => measure(selfMeasures.resizeControl(column, button)));
    return () => {
      unwatched();
      setResizeButton(null);
    };
  }, [measure, column]);
  const releaseLostHold = useEffectEvent((button: HTMLButtonElement): void => {
    columnResizes.pointerHolder(now()).mBind(holder =>
      holder.column === column && not(button.hasPointerCapture(holder.pointerId)) ? some(holder) : nothing())
      .map(lost => dispatch(tableActions.handleReleased({column, pointerId: lost.pointerId})));
  });

  const columnsInPlace = order.join('\n');
  useLayoutEffect(() => {
    maybe(resizeButton).map(button => releaseLostHold(button));
  }, [columnsInPlace, resizeButton]);

  const awakened = (): void => {
    measures.sharesAndFloors(measured(), order)
      .map(({widths, floors}) => dispatch(tableActions.awoken({widths, floors})));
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
      column, neighbor, pointer: {clientX: event.clientX, pointerId: event.pointerId}
    }));

  return <button ref={keepResizeButton} type="button"
    tabIndex={0}
    data-resize-handle
    disabled={not(hydrated)}
    className="resize-handle borderless unfilled held-bar-after focus-ringed"
    aria-label={shares.resizeLabel(column, namedShare)}
    onFocus={() => awakened()}
    onKeyDown={shares.resizeArrows(traded)}
    onKeyUp={shares.resizeArrowLifted(() => dispatch(tableActions.arrowLifted({column})))}
    onBlur={() => dispatch(tableActions.handleBlurred({column}))}
    onMouseDown={event => event.stopPropagation()}
    onPointerDown={(event: PointerEvent<HTMLElement>) => {
      event.stopPropagation();
      event.currentTarget.setPointerCapture(event.pointerId);
      awakened();
      measures.tableWidth(measured(), order).mBind(width => shares.grippedAt(width, event.clientX))
        .map(grip => dispatch(tableActions.gripped({column, grip, pointerId: event.pointerId})));
    }}
    onPointerMove={held ? followed : undefined}
    onPointerUp={release}
    onPointerCancel={release}
    onLostPointerCapture={release}/>;
};
