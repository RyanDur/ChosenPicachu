import {maybe, Maybe, nothing, some} from '@ryandur/sand';
import {HeldWidths, heldWidths} from './heldWidths';
import {CurrentReport} from './report';
import {ColumnWidths, Grip, shares} from './shares';

export type Resized = {readonly column: string; readonly shares: ColumnWidths};

type ColumnResize =
  | {readonly type: 'keyed'; readonly column: string; readonly from: number}
  | {
    readonly type: 'gripped'; readonly column: string; readonly from: number; readonly grip: Grip;
    readonly pointerId: number; readonly began: ColumnWidths;
  };

export type PointerResize = Exclude<ColumnResize, {type: 'keyed'}>;

export type GripPointer = {readonly clientX: number; readonly pointerId: number};

export type ResizableColumns = HeldWidths & CurrentReport & {
  readonly columnResize?: ColumnResize;
};

const trade = <State extends ResizableColumns>(state: State, column: string, neighbor: string, delta: number): State =>
  maybe(state.widths)
    .map(shares.traded(column, neighbor, delta, state.floors))
    .map(traded => heldWidths.measure(state, traded, state.floors))
    .orElse(state);

const endColumnResize = <State extends ResizableColumns>(state: State): State => {
  const ended: State = {...state, columnResize: undefined};
  return maybe(state.columnResize)
    .mBind(({column, from}) => maybe(state.widths).mBind(widths => maybe(widths[column]))
      .map((share): State => shares.wholePercent(share) === shares.wholePercent(from)
        ? ended
        : {...ended, report: {type: 'share', name: column, share}}))
    .orElse(ended);
};

const finished = (before: ResizableColumns, after: ResizableColumns): Maybe<Resized> =>
  maybe(after.report)
    .mBind(report => report !== before.report && report.type === 'share' ? some(report.name) : nothing())
    .mBind(column => maybe(after.widths).map((shares): Resized => ({column, shares})));

const ownColumnResize = (state: ResizableColumns, column: string): Maybe<ColumnResize> =>
  maybe(state.columnResize).mBind(columnResize => columnResize.column === column ? some(columnResize) : nothing());

const endOtherColumnResize = <State extends ResizableColumns>(state: State, column: string): State =>
  ownColumnResize(state, column).either(() => state, () => endColumnResize(state));

const startedAt = (state: ResizableColumns, column: string): Maybe<number> =>
  ownColumnResize(state, column).map(({from}) => from)
    .or(() => maybe(state.widths).mBind(widths => maybe(widths[column])));

const tradeBy = <State extends ResizableColumns>(
  state: State, column: string, neighbor: string, delta: number
): State => {
  const ours = endOtherColumnResize(state, column);
  return startedAt(ours, column)
    .map((from): State => trade({
      ...ours,
      columnResize: maybe(ours.columnResize).orElse<ColumnResize>({type: 'keyed', column, from})
    }, column, neighbor, delta))
    .orElse(ours);
};

const pointerColumnResize = (columnResize: ColumnResize): Maybe<PointerResize> =>
  columnResize.type === 'keyed' ? nothing() : some(columnResize);

const gripFor = <State extends ResizableColumns>(state: State, column: string, at: Grip, pointerId: number): State => {
  const ours = endOtherColumnResize(state, column);
  return startedAt(ours, column)
    .mBind(from => heldWidths.of(ours)
      .map((began): State => ({...ours, columnResize: {type: 'gripped', column, from, grip: at, pointerId, began}})))
    .orElse(ours);
};

const heldByAnother = (state: ResizableColumns, pointerId: number): Maybe<PointerResize> =>
  maybe(state.columnResize).mBind(pointerColumnResize)
    .mBind(columnResize => columnResize.pointerId === pointerId ? nothing() : some(columnResize));

const grip = <State extends ResizableColumns>(state: State, column: string, at: Grip, pointerId: number): State =>
  heldByAnother(state, pointerId).either(() => state, () => gripFor(state, column, at, pointerId));

const gripOf = (state: ResizableColumns, column: string, pointerId: number): Maybe<PointerResize> =>
  ownColumnResize(state, column).mBind(pointerColumnResize)
    .mBind(columnResize => columnResize.pointerId === pointerId ? some(columnResize) : nothing());

const pointerHolder = (state: ResizableColumns): Maybe<PointerResize> =>
  maybe(state.columnResize).mBind(pointerColumnResize);

const pointerHolds = (state: ResizableColumns, column: string): boolean =>
  ownColumnResize(state, column).mBind(pointerColumnResize).map(() => true).orElse(false);

const dragHandle = <State extends ResizableColumns>(
  state: State, column: string, neighbor: string, {clientX, pointerId}: GripPointer
): State =>
  gripOf(state, column, pointerId)
    .map(({grip, began}) => shares.traded(column, neighbor, shares.sought(grip, clientX), state.floors)(began))
    .map(traded => heldWidths.measure(state, traded, state.floors))
    .orElse(state);

const ungripOf = <State extends ResizableColumns>(state: State, column: string, pointerId: number): State =>
  gripOf(state, column, pointerId).map(() => endColumnResize(state)).orElse(state);

const endKeyedOf = <State extends ResizableColumns>(state: State, column: string): State =>
  ownColumnResize(state, column)
    .map(columnResize => columnResize.type === 'keyed' ? endColumnResize(state) : state)
    .orElse(state);

const namedShare = (state: ResizableColumns, column: string): Maybe<number> =>
  startedAt(state, column);

export const columnResizes = {
  tradeBy,
  grip,
  dragHandle,
  ungripOf,
  endKeyedOf,
  finished,
  pointerHolder,
  pointerHolds,
  namedShare
};
