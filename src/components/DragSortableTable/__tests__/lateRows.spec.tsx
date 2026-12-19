import {describe, expect, it} from 'vitest';
import {render, screen, within} from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import {ArrangedTable} from '../__test_support';

const rowsArriveLate = (): void => {
  const {rerender} = render(<ArrangedTable rows={[]}/>);
  rerender(<ArrangedTable rows={['first', 'second', 'third']}/>);
};

const moveDown = async (row: string): Promise<void> => {
  within(screen.getByRole('rowheader', {name: row})).getByRole('button', {name: /move row/}).focus();
  await userEvent.keyboard('{ArrowDown}');
};

describe('rows that arrive after the table is on the page', () => {
  it('still walk', async () => {
    rowsArriveLate();

    await moveDown('first');

    expect(screen.getAllByRole('rowheader').map(({textContent}) => textContent)).toEqual(['second', 'first', 'third']);
  });

  it('still say the move', async () => {
    rowsArriveLate();

    await moveDown('first');

    expect(screen.getByRole('status', {name: 'move report'})).toHaveTextContent('first moved to 2 of 3');
  });
});
