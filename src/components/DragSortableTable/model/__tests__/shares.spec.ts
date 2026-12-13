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

  describe('an arrow on a resize handle', () => {
    const pressed = (held: {key: string; altKey?: boolean; metaKey?: boolean; ctrlKey?: boolean}) => {
      const trades: number[] = [];
      const preventions: boolean[] = [];
      shares.resizeArrows(delta => trades.push(delta))({
        altKey: false, metaKey: false, ctrlKey: false, ...held,
        preventDefault: () => preventions.push(true),
        stopPropagation: () => undefined
      });
      return {trades, prevented: preventions.length > 0};
    };

    it('trades a step away from the column on its own', () => {
      expect(pressed({key: 'ArrowLeft'})).toEqual({trades: [-2], prevented: true});
    });

    it('is left to the browser with Alt held, so Alt+ArrowLeft goes Back', () => {
      expect(pressed({key: 'ArrowLeft', altKey: true})).toEqual({trades: [], prevented: false});
    });

    it('is left to the browser with Meta held', () => {
      expect(pressed({key: 'ArrowLeft', metaKey: true})).toEqual({trades: [], prevented: false});
    });

    it('is left to the browser with Ctrl held', () => {
      expect(pressed({key: 'ArrowRight', ctrlKey: true})).toEqual({trades: [], prevented: false});
    });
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

    it('yields nothing when no pointer holds a resize', () => {
      const noHolder: Maybe<{column: string; pointerId: number}> = nothing();

      expect(shares.lostHolder(noHolder, capturing(3)).orNull()).toBeNull();
    });
  });
});
