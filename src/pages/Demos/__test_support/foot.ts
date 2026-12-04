import {screen, within} from '@testing-library/react';
import userEvent from '@testing-library/user-event';

const theFoot = (): Promise<HTMLElement> => screen.findByRole('navigation', {name: 'Parts, in order'});

export const pageFoot = {
  leadsOn: async (): Promise<(string | null)[][]> =>
    within(await theFoot()).getAllByRole('link').map(link => [link.textContent, link.getAttribute('href')]),
  follow: async (name: string): Promise<void> => userEvent.click(within(await theFoot()).getByRole('link', {name}))
};
