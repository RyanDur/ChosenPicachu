import {screen, within} from '@testing-library/react';
import userEvent from '@testing-library/user-event';

const choice = (): Promise<HTMLElement> => screen.findByRole('group', {name: 'The columns’ widths'});
const columnsStatus = (): Promise<HTMLElement> => screen.findByRole('status', {name: 'what the columns did'});

export const columnWidthsChoice = {
  chosen: async (): Promise<HTMLElement> => within(await choice()).getByRole('radio', {checked: true}),
  choose: async (widths: 'sized by what is in them' | 'dealt by the style sheet'): Promise<void> =>
    userEvent.click(within(await choice()).getByRole('radio', {name: widths})),
  columnsStatus,
  lineStarting: (start: RegExp): Promise<HTMLElement> => screen.findByText(start)
};
