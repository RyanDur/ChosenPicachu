import {describe, expect, it} from 'vitest';
import {Maybe, nothing, some} from '@ryandur/sand';
import {shares} from '../shares';

describe('the shares vocabulary', () => {
  it('seeds the grip from the table width', () => {
    expect(shares.grippedAt(700, 120).orNull()).toEqual({fromX: 120, pxPerShare: 7});
  });

  it('seeds no grip from a table with no width', () => {
    expect(shares.grippedAt(0, 120).orNull()).toBeNull();
  });

  it('folds each move into the increment since the last one', () => {
    const grip = {fromX: 100, pxPerShare: 7};

    const first = shares.soughtTrade(grip, 170, 0);
    expect(first).toEqual({delta: 10, carried: 10});
    expect(shares.soughtTrade(grip, 240, first.carried)).toEqual({delta: 10, carried: 20});
  });

  it('floors a column at its header\'s padding, where its controls sit, when that is wider than the controls', () => {
    expect(shares.floorShare({controls: 48, padded: 66}, 800)).toBe(8.25);
  });

  it('floors a column at its controls when a finger needs more than the padding', () => {
    expect(shares.floorShare({controls: 88, padded: 15}, 800)).toBe(11);
  });

  it('speaks the resize announcement, with the share once the ledger exists', () => {
    expect(shares.resizeLabel('trades', some(24.4))).toBe('resize trades, 24%');
    expect(shares.resizeLabel('trades', nothing())).toBe('resize trades');
  });

  describe('a press from another pointer', () => {
    const tableHolding = (capture: number): HTMLTableElement => {
      const table = document.createElement('table');
      const handle = document.createElement('button');
      handle.className = 'resize-handle';
      handle.hasPointerCapture = pointerId => pointerId === capture;
      table.append(handle);
      return table;
    };

    it('leaves the holder whose pointer a handle in the table still captures', () => {
      expect(shares.lostHolder(some({column: 'vwap', pointerId: 7}), 8, tableHolding(7)).orNull()).toBeNull();
    });

    it('yields the holder whose pointer no handle in the table captures', () => {
      expect(shares.lostHolder(some({column: 'vwap', pointerId: 7}), 8, tableHolding(3)).orNull())
        .toEqual({column: 'vwap', pointerId: 7});
    });

    it('leaves the hold of the pointer that presses', () => {
      expect(shares.lostHolder(some({column: 'vwap', pointerId: 7}), 7, tableHolding(3)).orNull()).toBeNull();
    });

    it('yields nothing when no pointer holds a resize', () => {
      const noHolder: Maybe<{column: string; pointerId: number}> = nothing();

      expect(shares.lostHolder(noHolder, 8, tableHolding(3)).orNull()).toBeNull();
    });
  });
});
