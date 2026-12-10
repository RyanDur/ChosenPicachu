import {screen} from '@testing-library/react';
import userEvent from '@testing-library/user-event';

export const carriedLink = {
  named: (name: string): Promise<HTMLElement> => screen.findByRole('link', {name}),
  follow: async (name: string): Promise<void> => userEvent.click(await screen.findByRole('link', {name}))
};
