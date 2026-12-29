import {describe, expect, test} from 'vitest';
import {bothWays} from '../lighthouse/bothWays.mjs';

const compared = ({page, same = true, files = ['/index.html']}) => ({page, same, files: {head: files, base: files}});

describe('pages compared four at once and one at a time', () => {
  test('should audit a page only the slower way found changed', () => {
    const atOnce = [compared({page: 'a'}), compared({page: 'b'})];
    const inTurn = [compared({page: 'a'}), compared({page: 'b', same: false})];
    expect(bothWays.changed(atOnce, inTurn)).toEqual(['b']);
  });

  test('should audit a page only the quicker way found changed', () => {
    const atOnce = [compared({page: 'a', same: false}), compared({page: 'b'})];
    const inTurn = [compared({page: 'a'}), compared({page: 'b'})];
    expect(bothWays.changed(atOnce, inTurn)).toEqual(['a']);
  });

  test('should agree when both found the same of every page', () => {
    const found = [compared({page: 'a'}), compared({page: 'b', same: false})];
    expect(bothWays.disagreed(found, found)).toEqual([]);
  });

  test('should disagree on a page only one way found changed', () => {
    const atOnce = [compared({page: 'a'}), compared({page: 'b'})];
    const inTurn = [compared({page: 'a'}), compared({page: 'b', same: false})];
    expect(bothWays.disagreed(atOnce, inTurn)).toEqual(['b']);
  });

  test('should disagree on a page that asked for a file one way and not the other', () => {
    const atOnce = [compared({page: 'a', files: ['/index.html']})];
    const inTurn = [compared({page: 'a', files: ['/index.html', '/assets/late.js']})];
    expect(bothWays.disagreed(atOnce, inTurn)).toEqual(['a']);
  });
});
