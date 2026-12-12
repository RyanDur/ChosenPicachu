import {describe, expect, it} from 'vitest';
import {render, screen} from '@testing-library/react';
import {captured} from '../captured';
import {PointerSizing} from '../table-state';

const heldTrades: PointerSizing = {stage: 'gripped', column: 'trades', from: 20, grip: {fromX: 0, pxPerShare: 1}, pointerId: 7};

const tableWhoseTradesHandleCaptures = (capturing: (pointerId: number) => boolean): HTMLTableElement => {
  render(<table>
    <thead>
      <tr>
        <th data-column="trades">trades<button type="button" data-resize-handle aria-label="resize trades"/></th>
        <th data-column="buys">buys<button type="button" data-resize-handle aria-label="resize buys"/></th>
      </tr>
    </thead>
  </table>);
  screen.getByRole('button', {name: 'resize trades'}).hasPointerCapture = capturing;
  return screen.getByRole<HTMLTableElement>('table');
};

describe('a pointer hold on a column’s handle', () => {
  it('is still held while the column’s handle captures its pointer', () => {
    const table = tableWhoseTradesHandleCaptures(pointerId => pointerId === 7);

    expect(captured.stillIn(table)(heldTrades)).toBe(true);
  });

  it('is lost once the column’s handle no longer captures its pointer', () => {
    const table = tableWhoseTradesHandleCaptures(() => false);

    expect(captured.stillIn(table)(heldTrades)).toBe(false);
  });
});
