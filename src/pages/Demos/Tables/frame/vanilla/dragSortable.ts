import {maybe, Maybe} from '@ryandur/sand';
import {
  columnResizes, ColumnLabel, drags, measures, tableActions, TableColumn, TableState, tableStore
} from '@components/DragSortableTable/model';
import {
  headerShares,
  TableSource,
  MountedTable,
  Reconciler,
  tableEvents,
  wireParts,
  measuredTable,
  frameColumns,
  sortMenus,
  moveReport,
  frameRows
} from './tableBehavior';
import {cellMotion, columnGrip, rowGrip} from './tableMoves';
import {tableFacts} from '../../tableFacts';

const tellPage = ({order, store, table}: MountedTable): void => {
  maybe(table.ownerDocument.defaultView).map(framed =>
    framed.parent.postMessage(tableFacts.telling(tableFacts.of(order(), store.state)), framed.origin));
};

const surveyOf = ({drag}: TableState) => maybe(drag).map(held => held.survey).orNull();

const changesBetween = (previous: TableState, next: TableState) =>
  (...parts: (keyof TableState)[]): boolean => parts.some(part => previous[part] !== next[part]);

const dress = (context: MountedTable, previous: TableState, next: TableState): void => {
  const changed = changesBetween(previous, next);
  if (changed('widths', 'columnResize')) {
    headerShares.dress(context);
  }
  if (changed('drag', 'columnTraces', 'rowTraces')) {
    cellMotion.dress(context, next);
  }
  if (changed('report')) {
    context.report(maybe(next.report));
  }
  if (changed('report', 'widths') || surveyOf(previous) !== surveyOf(next)) {
    tellPage(context);
  }
};

const reconciled = (context: MountedTable, before: readonly TableColumn<ColumnLabel>[]): void => {
  if (drags.givenUnderHand(context.store.state, context.order())) {
    context.store.dispatch(tableActions.released());
  }
  frameColumns.arrange(context);
  frameRows.writeCells(context);
  frameRows.reseat(context);
  cellMotion.dress(context, context.store.state);
  sortMenus.announceChanged(context, before);
  if (before.map(({name}) => name).join() !== context.order().join()) {
    tellPage(context);
  }
};

const wired = (context: MountedTable): void => {
  const {table, store: hand, order} = context;
  hand.subscribe((previous, current) => dress(context, previous, current()));
  hand.subscribe((previous, current) =>
    columnResizes.finished(previous, current()).map(resized => tableEvents.tell(table, 'column-resized', resized)));
  table.addEventListener('shares-given', ({detail}) =>
    hand.dispatch(tableActions.widthsGiven({
      widths: detail, floors: measures.floors(measuredTable.of(table, order()), order()).orElse({})
    })));
  table.addEventListener('shares-forgotten', () => hand.dispatch(tableActions.widthsForgotten()));
  frameColumns.makeMovableHeadersGrabbable(table);
  wireParts(context);
  columnGrip.wire(context);
  rowGrip.wire(context);
};

export const dragSortable = (table: HTMLTableElement, {columns, rows}: TableSource): Reconciler => {
  const hand = tableStore();
  const output = moveReport.output(table);
  const context = (): Maybe<MountedTable> => maybe(table.tBodies.item(0)).map(body => ({
    store: hand,
    columns,
    rows,
    order: () => columns().map(({name}) => name),
    standing: () => rows().map(row => row.lookback.display),
    report: said => output.map(found => moveReport.write(found, said)),
    table,
    body,
    lanes: frameRows.lanes(body)
  }));
  context().map(wired);
  return before => context().map(mounted => reconciled(mounted, before));
};
