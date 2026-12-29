import {describe, expect, test} from 'vitest';
import {pagesToAudit} from '../lighthouse/pagesToAudit.mjs';

describe('the pages a pull request compares', () => {
  test('should be compared as many at once as asked, and no more', async () => {
    const underWay = new Set();
    const seen = [];
    const comparing = async page => {
      underWay.add(page);
      seen.push(underWay.size);
      await new Promise(resolve => setTimeout(resolve, 1));
      underWay.delete(page);
    };
    await pagesToAudit.compared(['a', 'b', 'c', 'd', 'e'], comparing, 2);
    expect(Math.max(...seen)).toBe(2);
  });

  test('should be answered in the order they are audited, whichever is done first', async () => {
    const wait = {a: 10, b: 0, c: 5};
    const comparing = page => new Promise(resolve => setTimeout(() => resolve(page), wait[page]));
    expect(await pagesToAudit.compared(['a', 'b', 'c'], comparing, 4)).toEqual(['a', 'b', 'c']);
  });
});

describe('the pages a pull request audits', () => {
  test('should be only the pages whose files differ between the builds', () => {
    expect(pagesToAudit.changed([{page: 'a', same: true}, {page: 'b', same: false}])).toEqual(['b']);
  });

  test('should be none when every page matches', () => {
    expect(pagesToAudit.changed([{page: 'a', same: true}, {page: 'b', same: true}])).toEqual([]);
  });
});
