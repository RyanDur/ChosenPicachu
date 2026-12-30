import {has, maybe, Maybe} from '@ryandur/sand';
import {arrangements, arrows, Grab, ColumnLabel, PointerPosition, PixelSizes, RowNudge, TableColumn, Carry, TableState, tableStore, tableActions, tableState, survey, travel, pointerLift, measures, columnResizes} from '@components/DragSortableTable/model';
import {
  headerShares,
  TableSource,
  MountedTable,
  Reconciler,
  TableContext,
  tableEvents,
  wireParts,
  mountedTable,
  measuredTable,
  surveyedTable,
  carry,
  frameColumns,
  sortMenus,
  moveReport,
  frameRows,
  cellMotion
} from './tableBehavior';
import {tableFacts} from '../../tableFacts';

const columnShoving = (context: MountedTable, name: string, to: number, widths: PixelSizes): void => {
  const current = context.order();
  const from = current.indexOf(name);
  tableEvents.tell(context.table, 'column-moved', {column: name, to});
  cellMotion.shoveColumns(context, survey.displacedBetween(current, from, to), {toward: to > from ? 'start' : 'end', by: maybe(widths[name]).orElse(0)});
};

const columnTo = (context: MountedTable, name: string, to: number, widths: PixelSizes): void => {
  if (maybe(context.store.state.drag).isNothing) {
    const current = context.order();
    const from = current.indexOf(name);
    const over = survey.distanceCrossed(current, widths, from, to);
    columnShoving(context, name, to, widths);
    context.store.dispatch(tableActions.columnWalkedTo({name, to, widths, order: current}));
    cellMotion.settleColumn(context, name, tableState.offsetWithoutDrift({x: to > from ? -over : over, y: 0}));
    const landing = arrangements.movedTo(current, name, to);
    if (arrangements.reordered(current, landing)) {
      tableEvents.tell(context.table, 'column-landed', {column: name, order: landing});
    }
  }
};

const columnBeside = (context: MountedTable, name: string, neighbor: string): void => {
  const current = context.order();
  const widths = maybe(context.store.state.drag).map(drag => drag.survey.columnWidths).orElse({});
  context.store.dispatch(tableActions.columnMovedBeside({name, neighbor, widths, order: current}));
  columnShoving(context, name, survey.interior(current.indexOf(neighbor), current.length), widths);
};

const rowShoving = (context: MountedTable, row: string, before: readonly string[], {to, heights}: Pick<RowNudge, 'to' | 'heights'>): void => {
  const from = before.indexOf(row);
  cellMotion.shoveRows(context, survey.displacedBetween(before, from, to), {toward: to > from ? 'up' : 'down', by: maybe(heights[row]).orElse(0)});
};

const rowNudged = (context: MountedTable, row: string, {from, to, heights}: RowNudge): void => {
  const before = context.standing();
  rowShoving(context, row, before, {to, heights});
  const crossed = survey.distanceCrossed(before, heights, from, to);
  cellMotion.settleRow(context, row, tableState.offsetWithoutDrift({x: 0, y: to > from ? -crossed : crossed}));
};

const rowTo = (context: MountedTable, row: string, {to, heights}: RowNudge): void => {
  const before = context.standing();
  tableEvents.tell(context.table, 'row-moved', {row, to, standing: before});
  context.store.dispatch(tableActions.rowWalkedTo({row, label: row, to, heights, standing: before}));
  tableEvents.tell(context.table, 'row-landed', {row, standing: arrangements.movedTo(before, row, to)});
};

const rowBeside = (context: MountedTable, row: string, neighbor: string): void => {
  const before = context.standing();
  const to = before.indexOf(neighbor);
  tableEvents.tell(context.table, 'row-moved', {row, to, standing: before});
  rowShoving(context, row, before,
    {to, heights: maybe(context.store.state.drag).map(drag => drag.survey.rowHeights).orElse({})});
};

const drop = (context: MountedTable): void => {
  const {store: hand, order, standing} = context;
  const {drag} = hand.state;
  if (has(drag)) {
    const from = tableState.carriedOffset(hand.state, order(), standing());
    hand.dispatch(tableActions.dropped({carry: drag, from, landing: {name: drag.held, order: drag.type === 'column' ? order() : standing()}}));
    if (drag.type === 'column') {
      cellMotion.settleColumn(context, drag.held, from);
      if (arrangements.reordered(tableState.orderAtLift(drag), order())) {
        tableEvents.tell(context.table, 'column-landed', {column: drag.held, order: order()});
      }
    } else {
      cellMotion.settleRow(context, drag.held, from);
    }
  }
};

const rowLanded = ({store, standing, table}: MountedTable): void => {
  const {drag} = store.state;
  if (has(drag) && drag.type === 'row') {
    tableState.rowLanding(drag, standing()).either(
      landing => tableEvents.tell(table, 'row-landed', {row: drag.held, standing: landing}),
      () => tableEvents.tell(table, 'row-carried-home', {row: drag.held, standing: standing()})
    );
  }
};

const moved = (context: MountedTable, position: PointerPosition): void => {
  const {store: hand, order, standing} = context;
  hand.dispatch(tableActions.drifted(position));
  const {drag} = hand.state;
  if (has(drag) && drag.type === 'column') {
    travel.eager(survey.columnUnder(order(), drag.survey), drag.held,
      neighbor => columnBeside(context, drag.held, neighbor))(position);
  } else if (has(drag) && drag.type === 'row') {
    travel.eager(survey.rowUnder(standing(), drag.survey), drag.held,
      neighbor => rowBeside(context, drag.held, neighbor))(position);
  }
};

const lift = (context: MountedTable, carry: Carry, grab: Grab): void => {
  cellMotion.clearTraces(context);
  context.store.dispatch(tableActions.lifted({carry, grab}));
};

const tellPage = ({order, store, table}: MountedTable): void => {
  maybe(table.ownerDocument.defaultView).map(framed =>
    framed.parent.postMessage(tableFacts.telling(tableFacts.of(order(), store.state)), framed.origin));
};

const surveyOf = ({drag}: TableState) => maybe(drag).map(held => held.survey).orNull();

const dress = (context: MountedTable, previous: TableState, next: TableState): void => {
  if (previous.widths !== next.widths || previous.columnResize !== next.columnResize) {
    headerShares.dress(context);
  }
  if (previous.drag !== next.drag) {
    carry.dress(context, next);
  }
  if (previous.report !== next.report) {
    context.report(maybe(next.report));
  }
  if (previous.report !== next.report || surveyOf(previous) !== surveyOf(next) || previous.widths !== next.widths) {
    tellPage(context);
  }
};

const withVerbs = (parts: MountedTable): TableContext => {
  const context: TableContext = {
    ...parts,
    lifted: (carry, grab) => lift(context, carry, grab),
    moved: position => moved(context, position),
    dropped: () => {
      rowLanded(context);
      drop(context);
    },
    rowNudged: (row, nudge) => rowNudged(context, row, nudge),
    rowMoved: (row, nudge) => rowTo(context, row, nudge)
  };
  return context;
};

const reconciled = (context: MountedTable, before: readonly TableColumn<ColumnLabel>[]): void => {
  if (tableState.givenUnderHand(context.store.state, context.order())) {
    context.store.dispatch(tableActions.released());
  }
  frameColumns.arrange(context);
  frameRows.writeCells(context);
  frameRows.reseat(context);
  carry.dress(context, context.store.state);
  sortMenus.announceChanged(context, before);
  if (before.map(({name}) => name).join() !== context.order().join()) {
    tellPage(context);
  }
};

const wired = (context: TableContext): void => {
  const {table, store: hand, order, standing} = context;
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
  mountedTable.columnHeaders(table).forEach(th => {
    const held = mountedTable.columnOfHeader(th);
    th.addEventListener('pointerdown', pointerLift.column(held, order,
      () => surveyedTable.of(table, order(), standing()), grab => context.lifted({type: 'column', held}, grab)));
    carry.follow(th, context);
    th.addEventListener('keydown', arrows.column(held, order, () => surveyedTable.columnWidths(table, order()),
      ({to, widths}) => columnTo(context, held, to, widths)));
  });
};

export const dragSortable = (table: HTMLTableElement, {columns, rows}: TableSource): Reconciler => {
  const hand = tableStore();
  const output = moveReport.output(table);
  const context = (): Maybe<TableContext> => maybe(table.tBodies.item(0)).map(body => withVerbs({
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
