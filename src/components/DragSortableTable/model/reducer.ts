import {maybe} from '@ryandur/sand';
import {Reducer, reducers} from '@components/store';
import {unions} from '@components/unions';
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
    .mBind(drag => tableReports.landing(carry.axis, tableState.orderAtLift(drag), carry.held, landing))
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
  const told = to === from ? state : {...state, report: {about: 'column' as const, name, landedAt: to, outOf: order.length}};
  const shoved = columnsShoved(told, walk);
  const over = survey.distanceCrossed(order, widths, from, to);
  return tableState.unsettle(shoved, {axis: 'column', held: name}, tableState.settlingFromSeat({x: to > from ? -over : over, y: 0}));
};

const rowBeside = (state: TableState, beside: RowBeside): TableState =>
  rowsShoved(state, {...beside, to: beside.standing.indexOf(beside.neighbor)});

const rowWalked = (state: TableState, walk: RowWalk): TableState => {
  const {row, label, to, heights, standing} = walk;
  const from = standing.indexOf(row);
  const told = to === from ? state : {...state, report: {about: 'row' as const, name: label, landedAt: to, outOf: standing.length}};
  const over = survey.distanceCrossed(standing, heights, from, to);
  return tableState.unsettle(rowsShoved(told, walk), {axis: 'row', held: row}, tableState.settlingFromSeat({x: 0, y: to > from ? -over : over}));
};

const motion = (state: TableState, action: TableAction): TableState => unions.someCaseOf(action, 'type', {
  dropped: ({carry, from, landing}): TableState => tableState.unsettle(landed(state, carry, landing), carry, from),
  unsettled: ({carry, from}): TableState => tableState.unsettle(state, carry, from),
  settled: ({carry}): TableState => tableState.settle(state, carry),
  shovedColumns: ({names, shove}): TableState => tableState.shoveColumns(state, names, shove),
  shovedRows: ({keys, shove}): TableState => tableState.shoveRows(state, keys, shove),
  columnMovedBeside: (beside): TableState => columnBeside(state, beside),
  columnWalkedTo: (walk): TableState => columnWalked(state, walk),
  rowMovedBeside: (beside): TableState => rowBeside(state, beside),
  rowWalkedTo: (walk): TableState => rowWalked(state, walk)
}).orElse(state);

const dragging = (state: TableState, action: TableAction): TableState => unions.someCaseOf(action, 'type', {
  lifted: ({carry, grab}): TableState => tableState.lift(state, carry, grab),
  drifted: ({moving}): TableState => tableState.drift(state, moving),
  released: (): TableState => tableState.ground(state),
  dropped: (): TableState => tableState.ground(state)
}).orElse(state);

const widths = (state: TableState, action: TableAction): TableState => unions.someCaseOf(action, 'type', {
  measured: ({widths, floors}): TableState => tableState.measure(state, widths, floors),
  awoken: ({widths, floors}): TableState => tableState.awaken(state, widths, floors),
  widthsGiven: ({widths, floors}): TableState => tableState.give(state, widths, floors),
  widthsForgotten: (): TableState => tableState.forget(state),
  tradedBy: ({column, neighbor, delta}): TableState => tableState.tradeBy(state, column, neighbor, delta),
  arrowLifted: ({column}): TableState => tableState.endKeyedSizingOf(state, column),
  handleLeft: ({column}): TableState => tableState.endKeyedSizingOf(state, column),
  gripped: ({column, grip, pointerId}): TableState => tableState.grip(state, column, grip, pointerId),
  handleDragged: ({column, neighbor, pointerAt}): TableState =>
    tableState.dragHandle(state, column, neighbor, pointerAt),
  handleReleased: ({column, pointerId}): TableState => tableState.ungripOf(state, column, pointerId)
}).orElse(state);

const sorting = (state: TableState, action: TableAction): TableState =>
  action.type === 'sortChosen' ? {...state, report: {about: 'sort', name: action.column, direction: action.direction}} : state;

const answering: Reducer<TableState, TableAction> = reducers.combined(motion, widths, dragging, sorting);

export const tableReducer = (state: TableState, action: Foreign): TableState =>
  tableActions.recognizes(action) ? answering(state, action) : state;
