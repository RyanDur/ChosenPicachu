import {describe, expect, it} from 'vitest';
import {lateRows} from '../__test_support';

describe('rows that arrive after the table is on the page', () => {
  it('still walk', async () => {
    lateRows.arrive(['first', 'second', 'third']);

    await lateRows.moveDown('first');

    expect(lateRows.order()).toEqual(['second', 'first', 'third']);
  });

  it('still say the move', async () => {
    lateRows.arrive(['first', 'second', 'third']);

    await lateRows.moveDown('first');

    expect(lateRows.moveReport()).toHaveTextContent('first moved to 2 of 3');
  });
});
