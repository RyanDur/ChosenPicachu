import {ids} from '@components';

describe('a fresh id', () => {
  test('should differ from the one before it', () => {
    expect(ids.fresh()).not.toBe(ids.fresh());
  });
});
