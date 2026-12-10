import {screen} from '@testing-library/react';
import userEvent from '@testing-library/user-event';

const named = (name: string): Promise<HTMLElement> => screen.findByRole('link', {name});

export const carriedLink = {
  named,
  follow: async (name: string): Promise<void> => userEvent.click(await named(name))
};
