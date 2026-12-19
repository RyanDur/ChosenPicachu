import {screen, within} from '@testing-library/react';
import userEvent from '@testing-library/user-event';

const name = 'Step through the game';

const steps = async (): Promise<HTMLElement> => screen.findByRole('group', {name});

const button = async (named: string): Promise<HTMLElement> => within(await steps()).findByRole('button', {name: named});

const buttonNames = async (): Promise<(string | null)[]> =>
  within(await steps()).getAllByRole('button').map(found => found.getAttribute('aria-label') ?? found.textContent);

export const stepsUnderTheBoard = {
  button,
  buttonNames,
  presses: async (named: string): Promise<void> => userEvent.click(await button(named)),
  ifAny: (): HTMLElement | null => screen.queryByRole('group', {name})
};
