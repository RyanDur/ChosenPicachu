import {render, screen, within} from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import {PlainTable} from './PlainTable';

const header = (column: string): HTMLElement => screen.getByRole('columnheader', {name: column});

const grip = (row: string): HTMLElement => within(screen.getByRole('rowheader', {name: row})).getByRole('button');

export const plainTableParts = {
  shown: (): void => {
    render(<PlainTable/>);
  },
  holdHeader: async (column: string): Promise<void> => {
    await userEvent.pointer({keys: '[MouseLeft>]', target: header(column)});
  },
  moveColumnByKey: async (column: string): Promise<void> => {
    header(column).focus();
    await userEvent.keyboard('{ArrowRight}');
  },
  pressAndLetGoOfGrip: async (row: string): Promise<void> => {
    await userEvent.pointer([{keys: '[MouseLeft>]', target: grip(row)}, {keys: '[/MouseLeft]', target: grip(row)}]);
  },
  moveRowByKey: async (row: string): Promise<void> => {
    grip(row).focus();
    await userEvent.keyboard('{ArrowDown}');
  },
  told: (): HTMLElement => screen.getByRole('status', {name: 'told'})
};
