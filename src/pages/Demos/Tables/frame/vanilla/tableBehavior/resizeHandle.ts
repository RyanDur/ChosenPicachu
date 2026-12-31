import {maybe, not} from '@ryandur/sand';
import {measures, shares, tableActions, heldWidths, columnResizes} from '@components/DragSortableTable/model';
import {MountedTable, mountedTable} from './mountedTable';
import {measuredTable} from './measuredTable';

type ResizableTable = Pick<MountedTable, 'table' | 'store' | 'order'>;

const awaken = ({table, store, order}: ResizableTable): void => {
  const measured = measuredTable.of(table, order());
  measures.sharesAndFloors(measured, order()).map(({widths, floors}) => store.dispatch(heldWidths.of(store.state)
    .map(() => tableActions.floorsMeasured({floors}))
    .orElse(tableActions.measured({widths, floors}))));
};

const resizing = (context: ResizableTable, column: string, handle: HTMLElement): void => {
  handle.addEventListener('focus', () => awaken(context));
  handle.addEventListener('pointerdown', event => {
    event.stopPropagation();
    awaken(context);
    measures.tableWidth(measuredTable.of(context.table, context.order()), context.order())
      .mBind(width => shares.grippedAt(width, event.clientX))
      .map(grip => context.store.dispatch(tableActions.gripped({column, grip, pointerId: event.pointerId})));
    handle.setPointerCapture(event.pointerId);
  });
  handle.addEventListener('pointermove', event => not(columnResizes.pointerHolds(context.store.state, column))
    ? undefined
    : context.store.dispatch(event.buttons === 0
      ? tableActions.handleReleased({column, pointerId: event.pointerId})
      : tableActions.handleDragged({
        column,
        neighbor: shares.neighborOf(context.order(), column),
        pointer: {clientX: event.clientX, pointerId: event.pointerId}
      })));
  (['pointerup', 'pointercancel', 'lostpointercapture'] as const).forEach(landing =>
    handle.addEventListener(landing, event =>
      context.store.dispatch(tableActions.handleReleased({column, pointerId: event.pointerId}))));
  handle.addEventListener('keyup', shares.resizeArrowLifted(() => context.store.dispatch(tableActions.arrowLifted({column}))));
  handle.addEventListener('blur', () => context.store.dispatch(tableActions.handleBlurred({column})));
  handle.addEventListener('keydown', shares.resizeArrows(delta => {
    awaken(context);
    const neighbor = shares.neighborOf(context.order(), column);
    context.store.dispatch(tableActions.tradedBy({column, neighbor, delta}));
  }));
};

export const resizeHandle = (context: ResizableTable, handle: HTMLElement): void => {
  maybe(handle.closest('th')).map(th => resizing(context, mountedTable.columnOfHeader(th), handle));
};
