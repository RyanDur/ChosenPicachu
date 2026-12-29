import {screen, within} from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import {computeAccessibleName} from 'dom-accessibility-api';

const menuFor = (toggle: HTMLElement): HTMLElement =>
  screen.getByLabelText(`${toggle.getAttribute('aria-label') ?? ''}, chosen`);

const toggleFor = (name: string): Promise<HTMLElement> => screen.findByRole('button', {name: `Actions for ${name}`});

export const userMenu = {
  open: async (name: string): Promise<void> => userEvent.click(await toggleFor(name)),
  opened: (name: string): HTMLElement => screen.getByRole('list', {name: `Actions for ${name}, chosen`}),
  ifOpen: (name: string): HTMLElement | null => screen.queryByRole('list', {name: `Actions for ${name}, chosen`}),
  follow: async (name: string, action: string): Promise<void> =>
    userEvent.click(within(menuFor(await toggleFor(name))).getByRole('link', {name: action})),
  openTheFirst: async (): Promise<HTMLElement> => {
    const [first] = await screen.findAllByRole('button', {name: /^Actions for /});
    await userEvent.click(first);
    return first;
  },
  actions: (toggle: HTMLElement): string[] =>
    within(menuFor(toggle)).getAllByRole('link').map(link => computeAccessibleName(link)),
  removal: (toggle: HTMLElement): HTMLElement => within(menuFor(toggle)).getByRole('button', {name: 'Remove'})
};
