import {screen} from '@testing-library/react';
import userEvent from '@testing-library/user-event';

export const decodedParams = {
  read: (): unknown => JSON.parse(screen.getByRole('status', {name: 'decoded'}).textContent),
  presses: async (name: string): Promise<void> => userEvent.click(await screen.findByRole('button', {name})),
  follows: async (name: string): Promise<void> => userEvent.click(await screen.findByRole('link', {name}))
};
