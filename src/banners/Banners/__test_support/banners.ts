import {screen, within} from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import {maybe} from '@ryandur/sand';

const panel = (): HTMLElement | null => screen.queryByRole('alert', {hidden: true});

export const banners = {
  raise: async (trouble = screen.getByRole('button', {name: 'trouble'})): Promise<void> => userEvent.click(trouble),
  raisers: (): HTMLElement[] => screen.getAllByRole('button', {name: 'trouble'}),
  saying: (message: string): HTMLElement[] => within(screen.getByRole('alert')).getAllByText(message),
  says: async (message: string): Promise<HTMLElement> => within(await screen.findByRole('alert')).findByText(message),
  saysIfAny: (message: string): HTMLElement | null =>
    maybe(panel()).map(raised => within(raised).queryByText(message)).orNull(),
  panel
};
