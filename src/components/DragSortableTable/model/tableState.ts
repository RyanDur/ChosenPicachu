import {has, maybe, Maybe, nothing, some} from '@ryandur/sand';
import {Direction, SortKey} from './sorting';
import {Drift, PointerPosition, travel} from './travel';
import {Grab} from './pointerLift';
import {Survey, survey} from './survey';
import {arrangements} from './arrangements';
import {ResizableColumns} from './columnResizes';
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

export type Traces<Shove> = {
  readonly settlingFrom?: CellOffset;
  readonly shoved?: Shove;
};

export type TableState = ResizableColumns & {
  readonly columnTraces: Readonly<Record<string, Traces<ColumnShove>>>;
  readonly rowTraces: Readonly<Record<string, Traces<RowShove>>>;
  readonly drag?: Drag;
};

const resting: TableState = {columnTraces: {}, rowTraces: {}, floors: {}};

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
