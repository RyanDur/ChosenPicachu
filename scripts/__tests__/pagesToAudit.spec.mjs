import {describe, expect, test} from 'vitest';
import {not} from '@ryandur/sand';
import {pagesToAudit} from '../lighthouse/pagesToAudit.mjs';

describe('the pages a pull request changed', () => {
  test('should name only the pages whose files differ between the builds', async () => {
    const differ = new Set(['b', 'd']);
    expect(await pagesToAudit.differing(['a', 'b', 'c', 'd'], async page => not(differ.has(page)))).toEqual(['b', 'd']);
  });

  test('should name no page when every page matches', async () => {
    expect(await pagesToAudit.differing(['a', 'b'], async () => true)).toEqual([]);
  });

  test('should compare one page at a time, in the order they are audited', async () => {
    const compared = [];
    const comparing = async page => {
      compared.push(`${page} starts`);
      await Promise.resolve();
      compared.push(`${page} ends`);
      return true;
    };
    await pagesToAudit.differing(['a', 'b'], comparing);
    expect(compared).toEqual(['a starts', 'a ends', 'b starts', 'b ends']);
  });
});
