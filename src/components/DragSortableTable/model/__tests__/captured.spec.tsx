import {describe, expect, it} from 'vitest';
import {Maybe, maybe} from '@ryandur/sand';
import {render, screen} from '@testing-library/react';
import {captured} from '../captured';
import {PointerSizing} from '../table-state';

const heldTrades: PointerSizing = {stage: 'gripped', column: 'trades', from: 20, grip: {fromX: 0, pxPerShare: 1}, pointerId: 7};

const tableWhoseTradesHandleCaptures = (capturing: (pointerId: number) => boolean): Maybe<HTMLTableElement> => {
  render(<table>
    <thead>
      <tr>
        <th data-column="trades">trades<button type="button" data-resize-handle aria-label="resize trades"/></th>
        <th data-column="buys">buys<button type="button" data-resize-handle aria-label="resize buys"/></th>
      </tr>
    </thead>
  </table>);
  const tradesHandle = screen.getByRole('button', {name: 'resize trades'});
  tradesHandle.hasPointerCapture = capturing;
  return maybe(tradesHandle.closest('table'));
};

describe('a pointer hold on a column’s handle', () => {
  it('is still held while the column’s handle captures its pointer', () => {
    const table = tableWhoseTradesHandleCaptures(pointerId => pointerId === 7);

    expect(table.map(captured.stillIn).map(stillIn => stillIn(heldTrades)).orNull()).toBe(true);
  });

  it('is lost once the column’s handle no longer captures its pointer', () => {
    const table = tableWhoseTradesHandleCaptures(() => false);

    expect(table.map(captured.stillIn).map(stillIn => stillIn(heldTrades)).orNull()).toBe(false);
  });
});
