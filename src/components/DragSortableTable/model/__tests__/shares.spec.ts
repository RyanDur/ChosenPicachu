import {describe, expect, it} from 'vitest';
import {nothing, some} from '@ryandur/sand';
import {shares} from '../shares';

describe('the shares vocabulary', () => {
  it('seeds the grip from the table width', () => {
    expect(shares.grippedAt(700, 120).orNull()).toEqual({fromX: 120, pxPerShare: 7});
  });

  it('seeds no grip from a table with no width', () => {
    expect(shares.grippedAt(0, 120).orNull()).toBeNull();
  });

  it('floors a column at its header\'s padding, where its controls sit, when that is wider than the controls', () => {
    expect(shares.floorShare({controlsWidth: 48, paddedWidth: 66, nameWidth: 0}, 800)).toBe(8.25);
  });

  it('floors a column at its controls when a finger needs more than the padding', () => {
    expect(shares.floorShare({controlsWidth: 88, paddedWidth: 15, nameWidth: 0}, 800)).toBe(11);
  });

  it('floors a column where its header\'s name stays whole beside the padding, with a pixel for the name\'s rounding', () => {
    expect(shares.floorShare({controlsWidth: 48, paddedWidth: 66, nameWidth: 53}, 800)).toBe(15);
  });

  it('speaks the resize announcement, with the share once the ledger exists', () => {
    expect(shares.resizeLabel('trades', some(24.4))).toBe('resize trades, 24%');
    expect(shares.resizeLabel('trades', nothing())).toBe('resize trades');
  });
});
