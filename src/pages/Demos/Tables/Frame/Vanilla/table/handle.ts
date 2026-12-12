import {maybe, not} from '@ryandur/sand';
import {shares, tableActions, tableState} from '@components/DragSortableTable/model';
import {MountedTable, mountedTable} from './table-state';

type Resizing = Pick<MountedTable, 'table' | 'store' | 'order'>;

const awaken = ({table, store, order}: Resizing): void => {
  const widths = tableState.widthsOf(store.state)
    .either(measured => measured, () => shares.measuredWidths(order(), table));
  store.dispatch(tableActions.measured(widths, shares.measuredFloors(order(), table)));
};

const resizing = (context: Resizing, column: string, handle: HTMLElement): void => {
  handle.addEventListener('focus', () => awaken(context));
  handle.addEventListener('pointerdown', event => {
    event.stopPropagation();
    awaken(context);
    shares.lostHolder(tableState.pointerHolder(context.store.state), event.pointerId, context.table)
      .map(lost => context.store.dispatch(tableActions.handleReleased(lost.column, lost.pointerId)));
    shares.grippedAt(context.table.getBoundingClientRect().width, event.clientX)
      .map(grip => context.store.dispatch(tableActions.gripped(column, grip, event.pointerId)));
    handle.setPointerCapture(event.pointerId);
  });
  handle.addEventListener('pointermove', event => not(tableState.pointerHolds(context.store.state, column))
    ? undefined
    : context.store.dispatch(
      tableActions.handleDragged(column, shares.neighborOf(context.order(), column), event.clientX, event.pointerId)));
  (['pointerup', 'pointercancel', 'lostpointercapture'] as const).forEach(landing =>
    handle.addEventListener(landing, event =>
      context.store.dispatch(tableActions.handleReleased(column, event.pointerId))));
  handle.addEventListener('keyup', shares.resizeArrowLifted(() => context.store.dispatch(tableActions.arrowLifted(column))));
  handle.addEventListener('blur', () => context.store.dispatch(tableActions.handleLeft(column)));
  handle.addEventListener('keydown', shares.resizeArrows(delta => {
    awaken(context);
    context.store.dispatch(tableActions.tradedBy(column, shares.neighborOf(context.order(), column), delta));
  }));
};

export const resizeHandle = (context: Resizing, handle: HTMLElement): void => {
  maybe(handle.closest('th')).map(th => resizing(context, mountedTable.columnOfHeader(th), handle));
};
