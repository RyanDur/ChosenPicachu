import {maybe} from '@ryandur/sand';
import {TableAction} from './actions';
import {cellOffset} from './cellOffset';
import {Carry, drags} from './drags';
import {Landing, tableReports} from './report';
import {PixelSizes, survey} from './survey';
import {TableState} from './tableState';
import {traces} from './traces';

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
  return traces.shoveColumns(state, survey.displacedBetween(order, from, to),
    {toward: to > from ? 'start' : 'end', by: maybe(widths[name]).orElse(0)});
};

const rowsShoved = (state: TableState, {row, heights, standing, to}: RowPassage): TableState => {
  const from = standing.indexOf(row);
  return traces.shoveRows(state, survey.displacedBetween(standing, from, to),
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
  const told = {...state, report: {type: 'column' as const, name, landedAt: to, outOf: order.length}};
  const shoved = columnsShoved(told, walk);
  const over = survey.distanceCrossed(order, widths, from, to);
  return traces.unsettle(shoved, {type: 'column', held: name}, cellOffset.withoutDrift({x: to > from ? -over : over, y: 0}));
};

const rowBeside = (state: TableState, crossing: RowCrossing): TableState =>
  rowsShoved(state, {...crossing, to: crossing.standing.indexOf(crossing.neighbor)});

const rowWalked = (state: TableState, walk: RowWalk): TableState => {
  const {row, label, to, heights, standing} = walk;
  const from = standing.indexOf(row);
  const told = {...state, report: {type: 'row' as const, name: label, landedAt: to, outOf: standing.length}};
  const over = survey.distanceCrossed(standing, heights, from, to);
  return traces.unsettle(rowsShoved(told, walk), {type: 'row', held: row}, cellOffset.withoutDrift({x: 0, y: to > from ? -over : over}));
};

export const moves = {landed, columnBeside, columnWalked, rowBeside, rowWalked};
