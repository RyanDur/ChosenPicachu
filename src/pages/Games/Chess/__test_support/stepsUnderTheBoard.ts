import {screen, within} from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import {computeAccessibleName} from 'dom-accessibility-api';

const name = 'Step through the game';

const steps = async (): Promise<HTMLElement> => screen.findByRole('group', {name});

const button = async (named: string): Promise<HTMLElement> => within(await steps()).findByRole('button', {name: named});

const buttonNames = async (): Promise<string[]> =>
  within(await steps()).getAllByRole('button').map(found => computeAccessibleName(found));

export const stepsUnderTheBoard = {
  button,
  buttonNames,
  presses: async (named: string): Promise<void> => userEvent.click(await button(named)),
  tabsOnFrom: async (named: string): Promise<void> => {
    (await button(named)).focus();
    await userEvent.tab();
  },
  ifAny: (): HTMLElement | null => screen.queryByRole('group', {name})
};
