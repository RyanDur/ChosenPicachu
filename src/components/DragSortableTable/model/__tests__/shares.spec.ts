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
    const capturing = (capture: number) => ({pointerId}: {pointerId: number}): boolean => pointerId === capture;

    it('leaves the holder whose pointer its handle still captures', () => {
      expect(shares.lostHolder(some({column: 'vwap', pointerId: 7}), capturing(7)).orNull()).toBeNull();
    });

    it('yields the holder whose pointer its handle no longer captures', () => {
      expect(shares.lostHolder(some({column: 'vwap', pointerId: 7}), capturing(3)).orNull())
        .toEqual({column: 'vwap', pointerId: 7});
    });

    it('yields the holder whose own pointer presses again after its handle lost the capture', () => {
      expect(shares.lostHolder(some({column: 'vwap', pointerId: 7}), capturing(3)).orNull())
        .toEqual({column: 'vwap', pointerId: 7});
    });

    it('yields nothing when no pointer holds a resize', () => {
      const noHolder: Maybe<{column: string; pointerId: number}> = nothing();

      expect(shares.lostHolder(noHolder, capturing(3)).orNull()).toBeNull();
    });
  });

  describe('the handle a label names', () => {
    it('names the column’s handle before any share', () => {
      expect(shares.namesHandleOf('trades')('resize trades')).toBe(true);
    });

    it('names the column’s handle with its share', () => {
      expect(shares.namesHandleOf('trades')('resize trades, 24%')).toBe(true);
    });

    it('names no other column’s handle that starts with the same word', () => {
      expect(shares.namesHandleOf('trades')('resize tradesmen, 24%')).toBe(false);
    });
  });
});
