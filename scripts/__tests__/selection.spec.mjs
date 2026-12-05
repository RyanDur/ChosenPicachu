import {describe, expect, test} from 'vitest';
import {not} from '@ryandur/sand';
import {selection} from '../lighthouse/selection.mjs';

describe('the pages a pull request changed', () => {
  test('should name only the pages whose files differ between the builds', async () => {
    const differ = new Set(['b', 'd']);
    expect(await selection.differing(['a', 'b', 'c', 'd'], async page => not(differ.has(page)))).toEqual(['b', 'd']);
  });

  test('should name no page when every page matches', async () => {
    expect(await selection.differing(['a', 'b'], async () => true)).toEqual([]);
  });

  test('should compare one page at a time, in the order they are audited', async () => {
    const compared = [];
    const comparing = async page => {
      compared.push(`${page} starts`);
      await Promise.resolve();
      compared.push(`${page} ends`);
      return true;
    };
    await selection.differing(['a', 'b'], comparing);
    expect(compared).toEqual(['a starts', 'a ends', 'b starts', 'b ends']);
  });
});
