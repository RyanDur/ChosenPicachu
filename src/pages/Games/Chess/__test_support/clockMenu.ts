import {screen} from '@testing-library/react';
import userEvent from '@testing-library/user-event';

// jsdom opens no popover, so the menu stays hidden here
const inTheMenu = (role: string, name: string): HTMLElement => screen.getByRole(role, {name, hidden: true});

const opener = (): Promise<HTMLElement> => screen.findByRole('button', {name: /^The clock: /});

const types = async (label: string, typed: string): Promise<void> => {
  const field = inTheMenu('spinbutton', label);
  await userEvent.clear(field);
  await userEvent.type(field, typed);
};

const picks = (label: string, option: string): Promise<void> =>
  userEvent.selectOptions(inTheMenu('combobox', label), option);

export const clockMenu = {
  opener,
  title: (): HTMLElement => inTheMenu('heading', 'Clock'),
  ofKind: async (kind: 'no clock' | 'whole game' | 'each move'): Promise<void> => {
    await opener();
    await userEvent.click(inTheMenu('radio', kind));
  },
  startingWith: (typed: string): Promise<void> => types('Each player starts with', typed),
  startingWithField: (): HTMLElement => inTheMenu('spinbutton', 'Each player starts with'),
  empties: (): Promise<void> => userEvent.clear(inTheMenu('spinbutton', 'Each player starts with')),
  addsNothing: (): Promise<void> => userEvent.clear(inTheMenu('spinbutton', 'Added after each move')),
  leavesTheField: (): Promise<void> => userEvent.tab(),
  startingWithSeconds: (seconds: string): Promise<void> => picks('Each player starts with', seconds),
  inUnit: (unit: string): Promise<void> => picks('Unit', unit),
  adding: (typed: string): Promise<void> => types('Added after each move', typed),
  lasting: (days: string): Promise<void> => picks('Each move may take up to', days),
  says: (words: string): HTMLElement => screen.getByText(words),
  saysIfAny: (words: string): HTMLElement | null => screen.queryByText(words)
};
