import {describe, expect, test} from 'vitest';
import {actions} from '@components/store';

type Counting =
  | {readonly type: 'added'; readonly by: number; readonly note?: string}
  | {readonly type: 'cleared'}
  | {readonly type: 'told'; readonly note?: string}
  | {readonly type: 'paused' | 'resumed'; readonly at: number};

const change = actions.creatorsOf<Counting>();

describe('an action creator made from an action’s type', () => {
  test('should build the action from its fields', () => {
    expect(change('added')({by: 3, note: 'late'})).toEqual({type: 'added', by: 3, note: 'late'});
  });

  test('should build an action that has no fields from nothing', () => {
    expect(change('cleared')()).toEqual({type: 'cleared'});
  });

  test('should build an action whose fields are all optional with them or without', () => {
    expect(change('told')()).toEqual({type: 'told'});
    expect(change('told')({note: 'late'})).toEqual({type: 'told', note: 'late'});
  });

  test('should build each of the types that share one set of fields', () => {
    expect(change('paused')({at: 5})).toEqual({type: 'paused', at: 5});
    expect(change('resumed')({at: 6})).toEqual({type: 'resumed', at: 6});
  });

  test('should refuse a name, a field or a value the action does not have', () => {
    // @ts-expect-error no action is named adds
    change('adds');
    // @ts-expect-error an added action has a by
    change('added')({});
    // @ts-expect-error its by is a number
    change('added')({by: '3'});
    // @ts-expect-error it has no field named from
    change('added')({by: 3, from: 2});
    // @ts-expect-error a cleared action has no fields
    expect(change('cleared')({by: 3})).toBeDefined();
  });
});
