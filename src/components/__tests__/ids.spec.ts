import {ids} from '@components';

describe('a fresh id', () => {
  test('should hold sixteen bytes as hex digits', () => {
    expect(ids.fresh()).toMatch(/^[0-9a-f]{32}$/);
  });

  test('should differ from the one before it', () => {
    expect(ids.fresh()).not.toBe(ids.fresh());
  });
});
