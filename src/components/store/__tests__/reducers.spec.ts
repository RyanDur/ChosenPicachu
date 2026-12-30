import {describe, expect, test} from 'vitest';
import {reducers} from '@components/store';

type Count = {readonly total: number};
type CountAction = {readonly type: 'added'; readonly by: number} | {readonly type: 'cleared'};

const adds = (count: Count, {by}: {readonly by: number}): Count => ({total: count.total + by});

describe('a reducer made from its cases', () => {
  test('should answer an action with the case named for its type, given the state and the action', () => {
    const counting = reducers.from<Count, CountAction>({added: adds, cleared: (): Count => ({total: 0})});

    expect(counting({total: 2}, {type: 'added', by: 3})).toEqual({total: 5});
    expect(counting({total: 2}, {type: 'cleared'})).toEqual({total: 0});
  });

  test('should keep the state as it was when only some actions have a case and this one has none', () => {
    const count: Count = {total: 2};
    const counting = reducers.fromSome<Count, CountAction>({added: adds});

    expect(counting(count, {type: 'added', by: 3})).toEqual({total: 5});
    expect(counting(count, {type: 'cleared'})).toBe(count);
  });

  test('should take what a case answers as the new state, even when it answers nothing', () => {
    const chosen = reducers.fromSome<string | undefined, {readonly type: 'dropped'}>({dropped: (): undefined => undefined});

    expect(chosen('first', {type: 'dropped'})).toBeUndefined();
  });
});
