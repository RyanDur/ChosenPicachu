import {keyed} from '../keyed';
import {Reducer} from './reducers';

export type Slice<State, Action> = {
  readonly initial: State;
  readonly reduce: Reducer<State, Action>;
};

export type Slices<State, Action> = {
  readonly [Key in keyof State]-?: Slice<State[Key], Action>;
};

// TypeScript can't prove that an object built one key at a time holds every key of a mapped type
// oxlint-disable-next-line typescript/consistent-type-assertions
const seed = <State>(): State => ({} as State);

const combined = <State extends object, Action>(keyedSlices: Slices<State, Action>): Slice<State, Action> => {
  const names = keyed.names(keyedSlices);
  return {
    initial: names.reduce((state, key) => ({...state, [key]: keyedSlices[key].initial}), seed<State>()),
    reduce: (state, action) =>
      names.reduce((next, key) => ({...next, [key]: keyedSlices[key].reduce(state[key], action)}), state)
  };
};

export const slices = {combined};
