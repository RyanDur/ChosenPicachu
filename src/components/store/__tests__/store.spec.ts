import {describe, expect, it} from 'vitest';
import {Reducer, Slice, slices, store} from '..';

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
const counting: Slice<Count, Action> = {initial: {count: 0}, reduce: count};
const saying: Slice<Words, Action> = {initial: {words: []}, reduce: say};

describe('a store sliced by key', () => {
  it('starts from the slices’ own initial states', () => {
    const page = store({slice: slices.combined<Page, Action>({counting, saying})});

    expect(page.state).toEqual({counting: {count: 0}, saying: {words: []}});
  });

  it("routes each action to every slice and keeps each slice's own state", () => {
    const page = store({slice: slices.combined<Page, Action>({counting, saying})});

    page.dispatch(counted());
    page.dispatch(said('hello'));
    page.dispatch(counted());

    expect(page.state).toEqual({counting: {count: 2}, saying: {words: ['hello']}});
  });

  it('a slice that ignores an action keeps its identity', () => {
    const page = store({slice: slices.combined<Page, Action>({counting, saying})});
    const before = page.state.saying;

    page.dispatch(counted());

    expect(page.state.saying).toBe(before);
  });
});
