import {Report} from './report';
import {has, maybe, Maybe, not, nothing, some} from '@ryandur/sand';
import {ColumnWidths, Grip, shares} from './shares';
import {Direction, SortKey} from './sorting';
import {Drift, PointerPosition, travel} from './travel';
import {Grab} from './pointerLift';
import {Survey, survey} from './survey';
import {arrangements} from './arrangements';
import {unions} from '@components/unions';

export type ColumnShove = {
  readonly toward: 'start' | 'end';
  readonly by: number;
};

export type RowShove = {
  readonly toward: 'up' | 'down';
  readonly by: number;
};

export type ColumnLabel = {
  readonly label: string;
};

export type TableColumn<C> = {
  readonly name: string;
  readonly data: C;
  readonly sorted?: Direction;
};

export type TableRow = {
  readonly key: string;
  readonly values: Readonly<Partial<Record<string, SortKey>>>;
};

export type Carry =
  | {readonly type: 'column'; readonly held: string}
  | {readonly type: 'row'; readonly held: string};

type Flight = {
  readonly survey: Survey;
  readonly stoodAt: number;
  readonly origin: Drift;
  readonly drift: Drift;
};

export type Drag =
  | Flight & {readonly type: 'column'; readonly held: string; readonly orderInHand: readonly string[]}
  | Flight & {readonly type: 'row'; readonly held: string};

export type ColumnDrag = Extract<Drag, {type: 'column'}>;
export type RowDrag = Extract<Drag, {type: 'row'}>;

export type CellOffset = {
  readonly seat: Drift;
  readonly drift: Drift;
};

export type Resized = {readonly column: string; readonly shares: ColumnWidths};

type ColumnResize =
  | {readonly type: 'keyed'; readonly column: string; readonly from: number}
  | {
    readonly type: 'gripped'; readonly column: string; readonly from: number; readonly grip: Grip;
    readonly pointerId: number; readonly began: ColumnWidths;
  };

export type PointerResize = Exclude<ColumnResize, {type: 'keyed'}>;

export type GripPointer = {readonly clientX: number; readonly pointerId: number};

export type Traces<Shove> = {
  readonly settlingFrom?: CellOffset;
  readonly shoved?: Shove;
};

export type TableState = {
  readonly widths?: ColumnWidths;
  readonly floors: ColumnWidths;
  readonly columnTraces: Readonly<Record<string, Traces<ColumnShove>>>;
  readonly rowTraces: Readonly<Record<string, Traces<RowShove>>>;
  readonly drag?: Drag;
  readonly columnResize?: ColumnResize;
  readonly report?: Report;
};

const resting: TableState = {columnTraces: {}, rowTraces: {}, floors: {}};

const measure = (state: TableState, widths: ColumnWidths, floors: ColumnWidths): TableState =>
  ({...state, widths, floors});

const awaken = (state: TableState, widths: ColumnWidths, floors: ColumnWidths): TableState =>
  has(state.widths) ? {...state, floors} : measure(state, widths, floors);

const give = (state: TableState, widths: ColumnWidths, floors: ColumnWidths): TableState =>
  measure(state, shares.raisedToFloors(floors)(widths), floors);

const sameFloors = (held: ColumnWidths, measured: ColumnWidths): boolean =>
  Object.keys(held).length === Object.keys(measured).length
  && Object.entries(measured).every(([column, floor]) => held[column] === floor);

const takeFloors = (state: TableState, floors: ColumnWidths): TableState =>
  has(state.widths) && not(sameFloors(state.floors, floors)) ? {...state, floors} : state;

const forget = ({widths: _forgotten, ...state}: TableState): TableState => state;

const widthsOf = ({widths}: TableState): Maybe<ColumnWidths> => maybe(widths);

const trade = (state: TableState, column: string, neighbor: string, delta: number): TableState =>
  maybe(state.widths)
    .map(previous => measure(state, shares.traded(column, neighbor, delta, state.floors)(previous), state.floors))
    .orElse(state);

const endColumnResize = ({columnResize, ...state}: TableState): TableState =>
  maybe(columnResize)
    .mBind(({column, from}) => maybe(state.widths).mBind(widths => maybe(widths[column]))
      .map((share): TableState => shares.wholePercent(share) === shares.wholePercent(from) ? state : {...state, report: {type: 'share', name: column, share}}))
    .orElse(state);

const resized = (before: TableState, after: TableState): Maybe<Resized> =>
  maybe(after.report)
    .mBind(report => report !== before.report && report.type === 'share' ? some(report.name) : nothing())
    .mBind(column => maybe(after.widths).map((shares): Resized => ({column, shares})));

const ownColumnResize = (state: TableState, column: string): Maybe<ColumnResize> =>
  maybe(state.columnResize).mBind(columnResize => columnResize.column === column ? some(columnResize) : nothing());

const endOtherColumnResize = (state: TableState, column: string): TableState =>
  ownColumnResize(state, column).either(() => state, () => endColumnResize(state));

const startedAt = (state: TableState, column: string): Maybe<number> =>
  ownColumnResize(state, column).map(({from}) => from)
    .or(() => maybe(state.widths).mBind(widths => maybe(widths[column])));

const tradeBy = (state: TableState, column: string, neighbor: string, delta: number): TableState => {
  const ours = endOtherColumnResize(state, column);
  return startedAt(ours, column)
    .map((from): TableState => trade({
      ...ours,
      columnResize: maybe(ours.columnResize).orElse<ColumnResize>({type: 'keyed', column, from})
    }, column, neighbor, delta))
    .orElse(ours);
};

const pointerColumnResize = (columnResize: ColumnResize): Maybe<PointerResize> =>
  columnResize.type === 'keyed' ? nothing() : some(columnResize);

const gripFor = (state: TableState, column: string, at: Grip, pointerId: number): TableState => {
  const ours = endOtherColumnResize(state, column);
  return startedAt(ours, column)
    .mBind(from => widthsOf(ours)
      .map((began): TableState => ({...ours, columnResize: {type: 'gripped', column, from, grip: at, pointerId, began}})))
    .orElse(ours);
};

const heldByAnother = (state: TableState, pointerId: number): Maybe<PointerResize> =>
  maybe(state.columnResize).mBind(pointerColumnResize)
    .mBind(columnResize => columnResize.pointerId === pointerId ? nothing() : some(columnResize));

const grip = (state: TableState, column: string, at: Grip, pointerId: number): TableState =>
  heldByAnother(state, pointerId).either(() => state, () => gripFor(state, column, at, pointerId));

const gripOf = (state: TableState, column: string, pointerId: number): Maybe<PointerResize> =>
  ownColumnResize(state, column).mBind(pointerColumnResize)
    .mBind(columnResize => columnResize.pointerId === pointerId ? some(columnResize) : nothing());

const pointerHolder = (state: TableState): Maybe<PointerResize> => maybe(state.columnResize).mBind(pointerColumnResize);

const pointerHolds = (state: TableState, column: string): boolean =>
  ownColumnResize(state, column).mBind(pointerColumnResize).map(() => true).orElse(false);

const dragHandle = (
  state: TableState, column: string, neighbor: string, {clientX, pointerId}: GripPointer
): TableState =>
  gripOf(state, column, pointerId)
    .map(({grip, began}): TableState =>
      measure(state, shares.traded(column, neighbor, shares.sought(grip, clientX), state.floors)(began), state.floors))
    .orElse(state);

const ungripOf = (state: TableState, column: string, pointerId: number): TableState =>
  gripOf(state, column, pointerId).map(() => endColumnResize(state)).orElse(state);

const endKeyedColumnResizeOf = (state: TableState, column: string): TableState =>
  ownColumnResize(state, column)
    .map(columnResize => columnResize.type === 'keyed' ? endColumnResize(state) : state)
    .orElse(state);

const namedShare = (state: TableState, column: string): Maybe<number> =>
  startedAt(state, column);

const untraced = (state: TableState): TableState => ({...state, columnTraces: {}, rowTraces: {}});

const traced = <Shove>(
  traces: Readonly<Record<string, Traces<Shove>>>,
  key: string,
  trace: Traces<Shove>
): Readonly<Record<string, Traces<Shove>>> =>
  ({...traces, [key]: {...traces[key], ...trace}});

const unsettledTrace = <Shove>(
  traces: Readonly<Record<string, Traces<Shove>>>,
  key: string
): Readonly<Record<string, Traces<Shove>>> =>
  Object.fromEntries(Object.entries(traces).filter(([tracedKey]) => tracedKey !== key));

const unsettle = (state: TableState, carry: Carry, from: CellOffset): TableState =>
  carry.type === 'column'
    ? {...state, columnTraces: traced(state.columnTraces, carry.held, {settlingFrom: from})}
    : {...state, rowTraces: traced(state.rowTraces, carry.held, {settlingFrom: from})};

const offsetWithoutDrift = (seat: Drift): CellOffset => ({seat, drift: travel.still});

const settle = (state: TableState, carry: Carry): TableState =>
  carry.type === 'column'
    ? {...state, columnTraces: unsettledTrace(state.columnTraces, carry.held)}
    : {...state, rowTraces: unsettledTrace(state.rowTraces, carry.held)};

const shoveColumns = (state: TableState, names: readonly string[], shove: ColumnShove): TableState =>
  ({...state, columnTraces: names.reduce((traces, name) => traced(traces, name, {shoved: shove}), state.columnTraces)});

const shoveRows = (state: TableState, keys: readonly string[], shove: RowShove): TableState =>
  ({...state, rowTraces: keys.reduce((traces, key) => traced(traces, key, {shoved: shove}), state.rowTraces)});

const columnsSurveyed = ({columnWidths}: Survey): readonly string[] => Object.keys(columnWidths);

const rowsSurveyed = ({rowHeights}: Survey): readonly string[] => Object.keys(rowHeights);

const flying = (grab: Grab): Flight => ({
  survey: grab.survey, stoodAt: grab.stoodAt, origin: grab.at, drift: travel.still
});

const columnDragOf = (held: string, grab: Grab): ColumnDrag =>
  ({type: 'column', held, ...flying(grab), orderInHand: columnsSurveyed(grab.survey)});

const rowDragOf = (held: string, grab: Grab): RowDrag => ({type: 'row', held, ...flying(grab)});

const dragOf = (carry: Carry, grab: Grab): Drag => unions.caseOf(carry, {
  column: ({held}): Drag => columnDragOf(held, grab),
  row: ({held}): Drag => rowDragOf(held, grab)
});

const lift = (state: TableState, carry: Carry, grab: Grab): TableState =>
  ({...untraced(state), drag: dragOf(carry, grab), report: undefined});

const drift = (state: TableState, position: PointerPosition): TableState =>
  has(state.drag) ? {...state, drag: {...state.drag, drift: travel.drifted(position, state.drag.origin)}} : state;

const orderAtLift = (drag: Drag): readonly string[] => unions.caseOf(drag, {
  column: (lifted): readonly string[] => columnsSurveyed(lifted.survey),
  row: (lifted): readonly string[] => rowsSurveyed(lifted.survey)
});

type Destination = (orderInHand: readonly string[]) => number;

const dragOfColumn = (state: TableState, name: string): Maybe<ColumnDrag> =>
  maybe(state.drag).mBind(drag => drag.type === 'column' && drag.held === name ? some(drag) : nothing());

const carriedTo = (drag: ColumnDrag, to: Destination): ColumnDrag =>
  ({...drag, orderInHand: arrangements.movedTo(drag.orderInHand, drag.held, to(drag.orderInHand))});

const carried = (state: TableState, column: string, to: Destination): TableState =>
  dragOfColumn(state, column).map(drag => ({...state, drag: carriedTo(drag, to)})).orElse(state);

const placeInHand = (state: TableState, column: string): Maybe<number> =>
  dragOfColumn(state, column).map(drag => drag.orderInHand.indexOf(column));

const landing = (drag: ColumnDrag): Maybe<readonly string[]> =>
  arrangements.reordered(orderAtLift(drag), drag.orderInHand) ? some(drag.orderInHand) : nothing();

const rowLanding = (drag: RowDrag, standing: readonly string[]): Maybe<readonly string[]> =>
  arrangements.reordered(orderAtLift(drag), standing) ? some(standing) : nothing();

const givenUnderHand = (state: TableState, order: readonly string[]): boolean =>
  maybe(state.drag).mBind(({held}) => dragOfColumn(state, held))
    .map(drag => arrangements.reordered(drag.orderInHand, order))
    .orElse(false);

const ground = ({drag: _drag, ...state}: TableState): TableState => state;

const seatOffset = (
  state: TableState,
  order: readonly string[],
  standing: readonly string[]
): Maybe<Drift> =>
  maybe(state.drag).map(drag => drag.type === 'column'
    ? {x: drag.stoodAt - survey.columnLeft(order, drag.survey)(drag.held), y: 0}
    : {x: 0, y: drag.stoodAt - survey.rowTop(standing, drag.survey)(drag.held)});

const carriedOffset = (state: TableState, order: readonly string[], standing: readonly string[]): CellOffset =>
  ({
    seat: seatOffset(state, order, standing).orElse(travel.still),
    drift: maybe(state.drag).map(drag => drag.drift).orElse(travel.still)
  });

export type TableView = {
  readonly state: TableState;
  readonly columns: readonly TableColumn<ColumnLabel>[];
  readonly rows: readonly TableRow[];
};

export const tableState = {
  resting,
  measure,
  awaken,
  widthsOf,
  give,
  takeFloors,
  forget,
  resized,
  tradeBy,
  grip,
  pointerHolder,
  pointerHolds,
  dragHandle,
  ungripOf,
  endKeyedColumnResizeOf,
  namedShare,
  unsettle,
  offsetWithoutDrift,
  settle,
  shoveColumns,
  shoveRows,
  dragOf,
  lift,
  drift,
  orderAtLift,
  dragOfColumn,
  placeInHand,
  carried,
  landing,
  rowLanding,
  givenUnderHand,
  ground,
  seatOffset,
  carriedOffset
};
