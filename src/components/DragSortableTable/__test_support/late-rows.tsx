import {render, screen, within} from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import {ArrangedTable} from './arranged-table';

export const lateRows = {
  arrive: (rows: readonly string[]): void => {
    const {rerender} = render(<ArrangedTable rows={[]}/>);
    rerender(<ArrangedTable rows={rows}/>);
  },
  moveDown: async (row: string): Promise<void> => {
    within(screen.getByRole('rowheader', {name: row})).getByRole('button', {name: /move row/}).focus();
    await userEvent.keyboard('{ArrowDown}');
  },
  order: (): readonly (string | null)[] => screen.getAllByRole('rowheader').map(({textContent}) => textContent),
  moveReport: (): HTMLElement => screen.getByRole('status', {name: 'move report'})
};
