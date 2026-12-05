import {describe, expect, test} from 'vitest';
import {Reducer, Slice, store} from '..';

type Count = {readonly count: number};
type Words = {readonly words: readonly string[]};
type Page = {readonly counting: Count; readonly saying: Words};
type Action = {readonly type: 'counted'} | {readonly type: 'said'; readonly word: string};

const count: Reducer<Count, Action> = (state, action) =>
  action.type === 'counted' ? {count: state.count + 1} : state;
const say: Reducer<Words, Action> = (state, action) =>
  action.type === 'said' ? {words: [...state.words, action.word]} : state;
const counted = (): Action => ({type: 'counted'});
const said = (word: string): Action => ({type: 'said', word});
const page: Slice<Page, Action> = {
  initial: {counting: {count: 0}, saying: {words: []}},
  reduce: (state, action) => ({counting: count(state.counting, action), saying: say(state.saying, action)})
};

describe('a store with one slice of two parts', () => {
  test('should start from the slice’s initial state', () => {
    expect(store({slice: page}).state).toEqual({counting: {count: 0}, saying: {words: []}});
  });

  test('should hand each action to the slice’s reduce', () => {
    const kept = store({slice: page});

    kept.dispatch(counted());
    kept.dispatch(said('hello'));
    kept.dispatch(counted());

    expect(kept.state).toEqual({counting: {count: 2}, saying: {words: ['hello']}});
  });

  test('should keep a part an action leaves alone as the same object', () => {
    const kept = store({slice: page});
    const before = kept.state.saying;

    kept.dispatch(counted());

    expect(kept.state.saying).toBe(before);
  });
});
