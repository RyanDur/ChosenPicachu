import {Reducer, reducers} from '@components/store';
import {ForeignAction, TableAction, tableActions} from './actions';
import {columnResizes} from './columnResizes';
import {drags} from './drags';
import {heldWidths} from './heldWidths';
import {moves} from './moves';
import {TableState} from './tableState';
import {traces} from './traces';

export type TableReducer = Reducer<TableState, ForeignAction>;

const motion = reducers.fromSome<TableState, TableAction>({
  dropped: (state, {carry, from, landing}): TableState =>
    traces.unsettle(moves.landed(state, carry, landing), carry, from),
  settled: (state, {carry}): TableState => traces.settle(state, carry),
  columnMovedBeside: (state, crossing): TableState => moves.columnBeside(state, crossing),
  columnWalkedTo: (state, walk): TableState => moves.columnWalked(state, walk),
  rowMovedBeside: (state, crossing): TableState => moves.rowBeside(state, crossing),
  rowWalkedTo: (state, walk): TableState => moves.rowWalked(state, walk)
});

const dragging = reducers.fromSome<TableState, TableAction>({
  lifted: (state, {carry, grab}): TableState =>
    ({...traces.cleared(state), drag: drags.fromGrab(carry, grab), report: undefined}),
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
  handleBlurred: (state, {column}): TableState => columnResizes.endKeyedOf(state, column),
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
