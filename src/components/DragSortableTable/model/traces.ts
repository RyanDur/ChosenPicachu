import type {Maybe} from '@ryandur/sand';
import {unions} from '@components/unions';
import {CellOffset} from './cellOffset';
import {Carry} from './drags';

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

export type CellMotion = Trace<ColumnShove | RowShove> & {readonly carriedAt: Maybe<CellOffset>};

export type Traces = {
  readonly columnTraces: Readonly<Record<string, Trace<ColumnShove>>>;
  readonly rowTraces: Readonly<Record<string, Trace<RowShove>>>;
};

const cleared = <State extends Traces>(state: State): State => ({...state, columnTraces: {}, rowTraces: {}});

const traced = <Shove>(
  byKey: Readonly<Record<string, Trace<Shove>>>,
  key: string,
  trace: Trace<Shove>
): Readonly<Record<string, Trace<Shove>>> =>
  ({...byKey, [key]: {...byKey[key], ...trace}});

const unsettledTrace = <Shove>(
  byKey: Readonly<Record<string, Trace<Shove>>>,
  key: string
): Readonly<Record<string, Trace<Shove>>> =>
  Object.fromEntries(Object.entries(byKey).filter(([tracedKey]) => tracedKey !== key));

const unsettle = <State extends Traces>(state: State, carry: Carry, from: CellOffset): State => unions.caseOf(carry, {
  column: ({held}): State => ({...state, columnTraces: traced(state.columnTraces, held, {settlingFrom: from})}),
  row: ({held}): State => ({...state, rowTraces: traced(state.rowTraces, held, {settlingFrom: from})})
});

const settle = <State extends Traces>(state: State, carry: Carry): State => unions.caseOf(carry, {
  column: ({held}): State => ({...state, columnTraces: unsettledTrace(state.columnTraces, held)}),
  row: ({held}): State => ({...state, rowTraces: unsettledTrace(state.rowTraces, held)})
});

const shoveColumns = <State extends Traces>(state: State, names: readonly string[], shove: ColumnShove): State =>
  ({...state, columnTraces: names.reduce((byKey, name) => traced(byKey, name, {shoved: shove}), state.columnTraces)});

const shoveRows = <State extends Traces>(state: State, keys: readonly string[], shove: RowShove): State =>
  ({...state, rowTraces: keys.reduce((byKey, key) => traced(byKey, key, {shoved: shove}), state.rowTraces)});

export const traces = {
  cleared,
  unsettle,
  settle,
  shoveColumns,
  shoveRows
};
