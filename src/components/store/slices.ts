import {Reducer} from './reducers';

export type Slice<State, Action> = {
  readonly initial: State;
  readonly reduce: Reducer<State, Action>;
};

export type Slices<State, Action> = {
  readonly [Key in keyof State]-?: Slice<State[Key], Action>;
};

function* namesIn<State extends object, Action>(keyedSlices: Slices<State, Action>): Generator<keyof State & string> {
  for (const key in keyedSlices) yield key;
}

const keysOf = <State extends object, Action>(keyedSlices: Slices<State, Action>): readonly (keyof State)[] =>
  [...namesIn(keyedSlices)];

// TypeScript can't prove that an object built one key at a time holds every key of a mapped type
// oxlint-disable-next-line typescript/consistent-type-assertions
const seed = <State>(): State => ({} as State);

const combined = <State extends object, Action>(keyedSlices: Slices<State, Action>): Slice<State, Action> => ({
  initial: keysOf(keyedSlices).reduce((state, key) => ({...state, [key]: keyedSlices[key].initial}), seed<State>()),
  reduce: (state, action) =>
    keysOf(keyedSlices).reduce((next, key) => ({...next, [key]: keyedSlices[key].reduce(state[key], action)}), state)
});

export const slices = {combined};
