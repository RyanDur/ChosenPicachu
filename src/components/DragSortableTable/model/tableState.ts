import {Direction, SortKey} from './sorting';
import {ResizableColumns} from './columnResizes';
import {Carry, CellOffset, CurrentDrag} from './drags';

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

export type Traces<Shove> = {
  readonly settlingFrom?: CellOffset;
  readonly shoved?: Shove;
};

export type TableState = ResizableColumns & CurrentDrag & {
  readonly columnTraces: Readonly<Record<string, Traces<ColumnShove>>>;
  readonly rowTraces: Readonly<Record<string, Traces<RowShove>>>;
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

const settle = (state: TableState, carry: Carry): TableState =>
  carry.type === 'column'
    ? {...state, columnTraces: unsettledTrace(state.columnTraces, carry.held)}
    : {...state, rowTraces: unsettledTrace(state.rowTraces, carry.held)};

const shoveColumns = (state: TableState, names: readonly string[], shove: ColumnShove): TableState =>
  ({...state, columnTraces: names.reduce((traces, name) => traced(traces, name, {shoved: shove}), state.columnTraces)});

const shoveRows = (state: TableState, keys: readonly string[], shove: RowShove): TableState =>
  ({...state, rowTraces: keys.reduce((traces, key) => traced(traces, key, {shoved: shove}), state.rowTraces)});

export type TableView = {
  readonly state: TableState;
  readonly columns: readonly TableColumn<ColumnLabel>[];
  readonly rows: readonly TableRow[];
};

export const tableState = {
  resting,
  untraced,
  unsettle,
  settle,
  shoveColumns,
  shoveRows
};
