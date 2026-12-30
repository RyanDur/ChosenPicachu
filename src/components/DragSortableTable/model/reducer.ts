import {maybe} from '@ryandur/sand';
import {Reducer, reducers} from '@components/store';
import {ForeignAction, TableAction, tableActions} from './actions';
import {columnResizes} from './columnResizes';
import {Carry, drags} from './drags';
import {heldWidths} from './heldWidths';
import {Landing, tableReports} from './report';
import {PixelSizes, survey} from './survey';
import {TableState, tableState} from './tableState';

export type TableReducer = Reducer<TableState, ForeignAction>;

const landed = (state: TableState, carry: Carry, landing: Landing): TableState =>
  maybe(state.drag)
    .mBind(drag => tableReports.landing(carry.type, drags.orderAtLift(drag), carry.held, landing))
    .map(report => ({...state, report}))
    .orElse(state);

type ColumnCrossing = Extract<TableAction, {type: 'columnMovedBeside'}>;
type ColumnWalk = Extract<TableAction, {type: 'columnWalkedTo'}>;
type RowCrossing = Extract<TableAction, {type: 'rowMovedBeside'}>;
type RowWalk = Extract<TableAction, {type: 'rowWalkedTo'}>;
type ColumnPassage = {
  readonly name: string;
  readonly widths: PixelSizes;
  readonly order: readonly string[];
  readonly to: number;
};
type RowPassage = {
  readonly row: string;
  readonly heights: PixelSizes;
  readonly standing: readonly string[];
  readonly to: number;
};

const columnsShoved = (state: TableState, {name, widths, order, to}: ColumnPassage): TableState => {
  const from = order.indexOf(name);
  return tableState.shoveColumns(state, survey.displacedBetween(order, from, to),
    {toward: to > from ? 'start' : 'end', by: maybe(widths[name]).orElse(0)});
};

const rowsShoved = (state: TableState, {row, heights, standing, to}: RowPassage): TableState => {
  const from = standing.indexOf(row);
  return tableState.shoveRows(state, survey.displacedBetween(standing, from, to),
    {toward: to > from ? 'up' : 'down', by: maybe(heights[row]).orElse(0)});
};

const neighborAfter = (arranged: readonly string[], name: string, neighbor: string): boolean =>
  arranged.indexOf(neighbor) > arranged.indexOf(name);

const crossedAlready = (state: TableState, {name, neighbor, order}: ColumnCrossing): boolean =>
  drags.ofColumn(state, name)
    .map(({orderInHand}) => neighborAfter(orderInHand, name, neighbor) !== neighborAfter(order, name, neighbor))
    .orElse(false);

const columnBeside = (state: TableState, crossing: ColumnCrossing): TableState => {
  if (crossedAlready(state, crossing)) {
    return state;
  }
  const {name, neighbor, order} = crossing;
  const carried = drags.carried(state, name, inHand => survey.interior(inHand.indexOf(neighbor), inHand.length));
  return columnsShoved(carried, {...crossing, to: survey.interior(order.indexOf(neighbor), order.length)});
};

const columnWalked = (state: TableState, walk: ColumnWalk): TableState => {
  const {name, to, widths, order} = walk;
  const from = order.indexOf(name);
  const told = to === from ? state : {...state, report: {type: 'column' as const, name, landedAt: to, outOf: order.length}};
  const shoved = columnsShoved(told, walk);
  const over = survey.distanceCrossed(order, widths, from, to);
  return tableState.unsettle(shoved, {type: 'column', held: name}, drags.offsetWithoutDrift({x: to > from ? -over : over, y: 0}));
};

const rowBeside = (state: TableState, crossing: RowCrossing): TableState =>
  rowsShoved(state, {...crossing, to: crossing.standing.indexOf(crossing.neighbor)});

const rowWalked = (state: TableState, walk: RowWalk): TableState => {
  const {row, label, to, heights, standing} = walk;
  const from = standing.indexOf(row);
  const told = to === from ? state : {...state, report: {type: 'row' as const, name: label, landedAt: to, outOf: standing.length}};
  const over = survey.distanceCrossed(standing, heights, from, to);
  return tableState.unsettle(rowsShoved(told, walk), {type: 'row', held: row}, drags.offsetWithoutDrift({x: 0, y: to > from ? -over : over}));
};

const motion = reducers.fromSome<TableState, TableAction>({
  dropped: (state, {carry, from, landing}): TableState =>
    tableState.unsettle(landed(state, carry, landing), carry, from),
  unsettled: (state, {carry, from}): TableState => tableState.unsettle(state, carry, from),
  settled: (state, {carry}): TableState => tableState.settle(state, carry),
  shovedColumns: (state, {names, shove}): TableState => tableState.shoveColumns(state, names, shove),
  shovedRows: (state, {keys, shove}): TableState => tableState.shoveRows(state, keys, shove),
  columnMovedBeside: (state, crossing): TableState => columnBeside(state, crossing),
  columnWalkedTo: (state, walk): TableState => columnWalked(state, walk),
  rowMovedBeside: (state, crossing): TableState => rowBeside(state, crossing),
  rowWalkedTo: (state, walk): TableState => rowWalked(state, walk)
});

const dragging = reducers.fromSome<TableState, TableAction>({
  lifted: (state, {carry, grab}): TableState =>
    ({...tableState.untraced(state), drag: drags.of(carry, grab), report: undefined}),
  drifted: (state, {position}): TableState => drags.drift(state, position),
  released: (state): TableState => drags.ground(state),
  dropped: (state): TableState => drags.ground(state)
});

const widths = reducers.fromSome<TableState, TableAction>({
  measured: (state, {widths, floors}): TableState => heldWidths.measure(state, widths, floors),
  awoken: (state, {widths, floors}): TableState => heldWidths.awaken(state, widths, floors),
  widthsGiven: (state, {widths, floors}): TableState => heldWidths.give(state, widths, floors),
  floorsMeasured: (state, {floors}): TableState => heldWidths.takeFloors(state, floors),
  widthsForgotten: (state): TableState => heldWidths.forget(state),
  tradedBy: (state, {column, neighbor, delta}): TableState => columnResizes.tradeBy(state, column, neighbor, delta),
  arrowLifted: (state, {column}): TableState => columnResizes.endKeyedOf(state, column),
  handleLeft: (state, {column}): TableState => columnResizes.endKeyedOf(state, column),
  gripped: (state, {column, grip, pointerId}): TableState => columnResizes.grip(state, column, grip, pointerId),
  handleDragged: (state, {column, neighbor, pointer}): TableState =>
    columnResizes.dragHandle(state, column, neighbor, pointer),
  handleReleased: (state, {column, pointerId}): TableState => columnResizes.ungripOf(state, column, pointerId)
});

const sorting = reducers.fromSome<TableState, TableAction>({
  sortChosen: (state, {column, direction}): TableState =>
    ({...state, report: {type: 'sort', name: column, direction}})
});

const answering: Reducer<TableState, TableAction> = reducers.combined(motion, widths, dragging, sorting);

export const tableReducer = (state: TableState, action: ForeignAction): TableState =>
  tableActions.recognizes(action) ? answering(state, action) : state;
