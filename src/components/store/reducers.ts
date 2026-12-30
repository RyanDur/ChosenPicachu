import {maybe} from '@ryandur/sand';

export type Reducer<State, Action> = (state: State, action: Action) => State;

type TaggedAction = {readonly type: PropertyKey};

type Cases<State, Action extends TaggedAction> = {
  readonly [Type in Action['type']]: Reducer<State, Action & Record<'type', Type>>
};

const combined = <State, Action>(...reducersInOrder: Reducer<State, Action>[]): Reducer<State, Action> =>
  (state, action) => reducersInOrder.reduce((reduced, reducer) => reducer(reduced, action), state);

const from = <State, Action extends TaggedAction>(cases: Cases<State, Action>): Reducer<State, Action> =>
  (state, action) => {
    const type: Action['type'] = action.type;
    return cases[type](state, action);
  };

const fromSome = <State, Action extends TaggedAction>(cases: Partial<Cases<State, Action>>): Reducer<State, Action> =>
  (state, action) => {
    const type: Action['type'] = action.type;
    const chosen: Reducer<State, Action & Record<'type', Action['type']>> | undefined = cases[type];
    return maybe(chosen).map(reduce => reduce(state, action)).orElse(state);
  };

export const reducers = {combined, from, fromSome};
