import {has, not} from '@ryandur/sand';
import {screen, within} from '@testing-library/react';
import userEvent from '@testing-library/user-event';

const ifOpen = (column: string): HTMLElement | null => screen.queryByRole('list', {name: `sort ${column} by`});

const opens = (column: string): Promise<void> =>
  userEvent.click(screen.getByRole('button', {name: `sort ${column}`}));

const choice = async (column: string, words: string): Promise<HTMLElement> => {
  if (not(has(ifOpen(column)))) await opens(column);
  return within(screen.getByRole('list', {name: `sort ${column} by`})).getByRole('button', {name: words});
};

export const sortMenu = {
  isOpen: (column: string): boolean => has(ifOpen(column)),
  opens,
  choice,
  choose: async (column: string, words: string): Promise<void> => userEvent.click(await choice(column, words))
};
