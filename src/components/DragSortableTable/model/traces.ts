import {Carry, CellOffset} from './drags';

export type ColumnShove = {
  readonly toward: 'start' | 'end';
  readonly by: number;
};

export type RowShove = {
  readonly toward: 'up' | 'down';
  readonly by: number;
};

export type Trace<Shove> = {
  readonly settlingFrom?: CellOffset;
  readonly shoved?: Shove;
};

export type Traces = {
  readonly columnTraces: Readonly<Record<string, Trace<ColumnShove>>>;
  readonly rowTraces: Readonly<Record<string, Trace<RowShove>>>;
};

const cleared = <State extends Traces>(state: State): State => ({...state, columnTraces: {}, rowTraces: {}});

const traced = <Shove>(
  traces: Readonly<Record<string, Trace<Shove>>>,
  key: string,
  trace: Trace<Shove>
): Readonly<Record<string, Trace<Shove>>> =>
  ({...traces, [key]: {...traces[key], ...trace}});

const unsettledTrace = <Shove>(
  traces: Readonly<Record<string, Trace<Shove>>>,
  key: string
): Readonly<Record<string, Trace<Shove>>> =>
  Object.fromEntries(Object.entries(traces).filter(([tracedKey]) => tracedKey !== key));

const unsettle = <State extends Traces>(state: State, carry: Carry, from: CellOffset): State =>
  carry.type === 'column'
    ? {...state, columnTraces: traced(state.columnTraces, carry.held, {settlingFrom: from})}
    : {...state, rowTraces: traced(state.rowTraces, carry.held, {settlingFrom: from})};

const settle = <State extends Traces>(state: State, carry: Carry): State =>
  carry.type === 'column'
    ? {...state, columnTraces: unsettledTrace(state.columnTraces, carry.held)}
    : {...state, rowTraces: unsettledTrace(state.rowTraces, carry.held)};

const shoveColumns = <State extends Traces>(state: State, names: readonly string[], shove: ColumnShove): State =>
  ({...state, columnTraces: names.reduce((traces, name) => traced(traces, name, {shoved: shove}), state.columnTraces)});

const shoveRows = <State extends Traces>(state: State, keys: readonly string[], shove: RowShove): State =>
  ({...state, rowTraces: keys.reduce((traces, key) => traced(traces, key, {shoved: shove}), state.rowTraces)});

export const traces = {
  cleared,
  unsettle,
  settle,
  shoveColumns,
  shoveRows
};
