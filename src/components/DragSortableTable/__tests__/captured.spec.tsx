import {describe, expect, it} from 'vitest';
import {captured} from '../captured';
import {PointerSizing} from '../model';
import {handleHeld} from '../__test_support';

const holding = (column: string, pointerId: number): PointerSizing =>
  ({stage: 'gripped', column, from: 20, grip: {fromX: 0, pxPerShare: 1}, pointerId, began: {}});

describe('a pointer hold on a column’s handle', () => {
  it('is still held while the column’s handle captures its pointer', async () => {
    const {table, pointerId} = await handleHeld('trades');

    expect(table.map(captured.stillIn).map(stillIn => stillIn(holding('trades', pointerId))).orNull()).toBe(true);
  });

  it('is lost once the column’s handle no longer captures its pointer', async () => {
    const {table, pointerId, lose} = await handleHeld('trades');

    lose();

    expect(table.map(captured.stillIn).map(stillIn => stillIn(holding('trades', pointerId))).orNull()).toBe(false);
  });

  it('is not another column’s, though that column’s handle captures the same pointer', async () => {
    const {table, pointerId} = await handleHeld('buys');

    expect(table.map(captured.stillIn).map(stillIn => stillIn(holding('trades', pointerId))).orNull()).toBe(false);
  });
});
