import {Reducer} from './reducers';

export type Slice<State, Action> = {
  readonly initial: State;
  readonly reduce: Reducer<State, Action>;
};
