import {screen} from '@testing-library/react';
import userEvent from '@testing-library/user-event';

// jsdom opens no popover, so the menu stays hidden here
const inTheMenu = (role: string, name: string): HTMLElement => screen.getByRole(role, {name, hidden: true});

const opener = (): Promise<HTMLElement> => screen.findByRole('button', {name: /^The clock: /});

const startingWithField = (): HTMLElement => inTheMenu('spinbutton', 'Each player starts with');

const types = async (label: string, typed: string): Promise<void> => {
  const field = inTheMenu('spinbutton', label);
  await userEvent.clear(field);
  await userEvent.type(field, typed);
};

const picks = (label: string, option: string): Promise<void> =>
  userEvent.selectOptions(inTheMenu('combobox', label), option);

// a browser's own Back takes no focus from the field, and a button on the page would
const goesBackWhileTyping = async (): Promise<void> => {
  const back = screen.getByRole('button', {name: 'browser back'});
  back.addEventListener('mousedown', press => press.preventDefault(), {once: true});
  await userEvent.click(back);
};

export const clockMenu = {
  opener,
  title: (): HTMLElement => inTheMenu('heading', 'Clock'),
  ofKind: async (kind: 'no clock' | 'whole game' | 'each move'): Promise<void> => {
    await opener();
    await userEvent.click(inTheMenu('radio', kind));
  },
  startingWith: (typed: string): Promise<void> => types('Each player starts with', typed),
  startingWithField,
  empties: (): Promise<void> => userEvent.clear(startingWithField()),
  deletesADigit: (): Promise<void> => userEvent.type(startingWithField(), '{Backspace}'),
  typesOn: (typed: string): Promise<void> => userEvent.type(startingWithField(), typed),
  addsNothing: (): Promise<void> => userEvent.clear(inTheMenu('spinbutton', 'Added after each move')),
  goesBackWhileTyping,
  leavesTheField: (): Promise<void> => userEvent.tab(),
  startingWithSeconds: (seconds: string): Promise<void> => picks('Each player starts with', seconds),
  inUnit: (unit: string): Promise<void> => picks('Unit', unit),
  adding: (typed: string): Promise<void> => types('Added after each move', typed),
  lasting: (days: string): Promise<void> => picks('Each move may take up to', days),
  says: (words: string): HTMLElement => screen.getByText(words),
  saysIfAny: (words: string): HTMLElement | null => screen.queryByText(words)
};
