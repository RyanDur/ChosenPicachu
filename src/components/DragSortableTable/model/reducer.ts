import {maybe} from '@ryandur/sand';
import {Reducer, reducers} from '@components/store';
import {Foreign, TableAction, tableActions} from './actions';
import {Landing, tableReports} from './report';
import {PixelSizes, survey} from './survey';
import {
  Carry,
  TableState,
  tableState
} from './table-state';

export type TableReducer = Reducer<TableState, Foreign>;

const landed = (state: TableState, carry: Carry, landing: Landing): TableState =>
  maybe(state.drag)
    .mBind(drag => tableReports.landing(carry.type, tableState.orderAtLift(drag), carry.held, landing))
    .map(report => ({...state, report}))
    .orElse(state);

type ColumnBeside = Extract<TableAction, {type: 'columnMovedBeside'}>;
type ColumnWalk = Extract<TableAction, {type: 'columnWalkedTo'}>;
type RowBeside = Extract<TableAction, {type: 'rowMovedBeside'}>;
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

const crossedAlready = (state: TableState, {name, neighbor, order}: ColumnBeside): boolean =>
  tableState.dragOfColumn(state, name)
    .map(({orderInHand}) => neighborAfter(orderInHand, name, neighbor) !== neighborAfter(order, name, neighbor))
    .orElse(false);

const columnBeside = (state: TableState, beside: ColumnBeside): TableState => {
  if (crossedAlready(state, beside)) {
    return state;
  }
  const {name, neighbor, order} = beside;
  const carried = tableState.carried(state, name, inHand => survey.interior(inHand.indexOf(neighbor), inHand.length));
  return columnsShoved(carried, {...beside, to: survey.interior(order.indexOf(neighbor), order.length)});
};

const columnWalked = (state: TableState, walk: ColumnWalk): TableState => {
  const {name, to, widths, order} = walk;
  const from = order.indexOf(name);
  const told = to === from ? state : {...state, report: {type: 'column' as const, name, landedAt: to, outOf: order.length}};
  const shoved = columnsShoved(told, walk);
  const over = survey.distanceCrossed(order, widths, from, to);
  return tableState.unsettle(shoved, {type: 'column', held: name}, tableState.settlingFromSeat({x: to > from ? -over : over, y: 0}));
};

const rowBeside = (state: TableState, beside: RowBeside): TableState =>
  rowsShoved(state, {...beside, to: beside.standing.indexOf(beside.neighbor)});

const rowWalked = (state: TableState, walk: RowWalk): TableState => {
  const {row, label, to, heights, standing} = walk;
  const from = standing.indexOf(row);
  const told = to === from ? state : {...state, report: {type: 'row' as const, name: label, landedAt: to, outOf: standing.length}};
  const over = survey.distanceCrossed(standing, heights, from, to);
  return tableState.unsettle(rowsShoved(told, walk), {type: 'row', held: row}, tableState.settlingFromSeat({x: 0, y: to > from ? -over : over}));
};

const motion = reducers.fromSome<TableState, TableAction>({
  dropped: (state, {carry, from, landing}): TableState =>
    tableState.unsettle(landed(state, carry, landing), carry, from),
  unsettled: (state, {carry, from}): TableState => tableState.unsettle(state, carry, from),
  settled: (state, {carry}): TableState => tableState.settle(state, carry),
  shovedColumns: (state, {names, shove}): TableState => tableState.shoveColumns(state, names, shove),
  shovedRows: (state, {keys, shove}): TableState => tableState.shoveRows(state, keys, shove),
  columnMovedBeside: (state, beside): TableState => columnBeside(state, beside),
  columnWalkedTo: (state, walk): TableState => columnWalked(state, walk),
  rowMovedBeside: (state, beside): TableState => rowBeside(state, beside),
  rowWalkedTo: (state, walk): TableState => rowWalked(state, walk)
});

const dragging = reducers.fromSome<TableState, TableAction>({
  lifted: (state, {carry, grab}): TableState => tableState.lift(state, carry, grab),
  drifted: (state, {moving}): TableState => tableState.drift(state, moving),
  released: (state): TableState => tableState.ground(state),
  dropped: (state): TableState => tableState.ground(state)
});

const widths = reducers.fromSome<TableState, TableAction>({
  measured: (state, {widths, floors}): TableState => tableState.measure(state, widths, floors),
  awoken: (state, {widths, floors}): TableState => tableState.awaken(state, widths, floors),
  widthsGiven: (state, {widths, floors}): TableState => tableState.give(state, widths, floors),
  sharesAsked: (state): TableState => tableState.askForShares(state),
  floorsMeasured: (state, {floors}): TableState =>
    tableState.widthsOf(state).either(held => tableState.give(state, held, floors), () => state),
  widthsForgotten: (state): TableState => tableState.forget(state),
  tradedBy: (state, {column, neighbor, delta}): TableState => tableState.tradeBy(state, column, neighbor, delta),
  arrowLifted: (state, {column}): TableState => tableState.endKeyedSizingOf(state, column),
  handleLeft: (state, {column}): TableState => tableState.endKeyedSizingOf(state, column),
  gripped: (state, {column, grip, pointerId}): TableState => tableState.grip(state, column, grip, pointerId),
  handleDragged: (state, {column, neighbor, pointerAt}): TableState =>
    tableState.dragHandle(state, column, neighbor, pointerAt),
  handleReleased: (state, {column, pointerId}): TableState => tableState.ungripOf(state, column, pointerId)
});

const sorting = reducers.fromSome<TableState, TableAction>({
  sortChosen: (state, {column, direction}): TableState =>
    ({...state, report: {type: 'sort', name: column, direction}})
});

const answering: Reducer<TableState, TableAction> = reducers.combined(motion, widths, dragging, sorting);

export const tableReducer = (state: TableState, action: Foreign): TableState =>
  tableActions.recognizes(action) ? answering(state, action) : state;
