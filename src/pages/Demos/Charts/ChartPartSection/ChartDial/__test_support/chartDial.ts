import {screen, within} from '@testing-library/react';
import userEvent from '@testing-library/user-event';

const theDial = (): Promise<HTMLElement> =>
  screen.findByRole('group', {name: 'The chart this tutorial builds'});

export const chartDial = {
  offered: async (): Promise<string[]> =>
    within(await theDial()).getAllByRole('radio').map(choice => choice.closest('label')?.textContent ?? ''),
  chosen: async (): Promise<HTMLElement> => within(await theDial()).getByRole('radio', {checked: true}),
  choose: async (name: string): Promise<void> =>
    userEvent.click(within(await theDial()).getByRole('radio', {name})),
  foundNow: (): HTMLElement | null => screen.queryByRole('group', {name: 'The chart this tutorial builds'}),
  amongTheParts: async (): Promise<HTMLElement | null> =>
    within(await screen.findByRole('navigation', {name: 'Parts'}))
      .queryByRole('group', {name: 'The chart this tutorial builds'})
};
