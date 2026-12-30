import {screen, within} from '@testing-library/react';
import userEvent from '@testing-library/user-event';

const foot = (): Promise<HTMLElement> => screen.findByRole('navigation', {name: 'Parts, in order'});

export const partFoot = {
  leadsOn: async (): Promise<(string | null)[][]> =>
    within(await foot()).getAllByRole('link').map(link => [link.textContent, link.getAttribute('href')]),
  saying: async (words: string): Promise<HTMLElement> => within(await foot()).getByText(words),
  follow: async (name: string): Promise<void> => userEvent.click(within(await foot()).getByRole('link', {name}))
};
