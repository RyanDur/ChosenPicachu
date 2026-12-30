import {not} from '@ryandur/sand';
import {screen, within} from '@testing-library/react';
import userEvent from '@testing-library/user-event';

const opener = (): Promise<HTMLElement> => screen.findByRole('button', {name: /^The clock: /});

const menuIfOpen = (): HTMLElement | null => screen.queryByRole('region', {name: 'Clock'});

const clockMenuPart = (role: string, name: string): HTMLElement =>
  within(screen.getByRole('region', {name: 'Clock'})).getByRole(role, {name});

const opens = async (): Promise<void> => {
  const shut = await opener();
  if (not(menuIfOpen())) await userEvent.click(shut);
};

const onceOpen = async (act: () => Promise<void>): Promise<void> => {
  await opens();
  await act();
};

const startingWithField = (): HTMLElement => clockMenuPart('spinbutton', 'Each player starts with');

const types = (label: string, typed: string): Promise<void> => onceOpen(async () => {
  const field = clockMenuPart('spinbutton', label);
  await userEvent.clear(field);
  await userEvent.type(field, typed);
});

const picks = (label: string, option: string): Promise<void> =>
  onceOpen(() => userEvent.selectOptions(clockMenuPart('combobox', label), option));

const deletesDigits = (count: number): Promise<void> =>
  onceOpen(() => userEvent.type(startingWithField(), '{Backspace}'.repeat(count)));

// a browser's own Back takes no focus from the field, and a button on the page would
const goesBackWhileTyping = async (): Promise<void> => {
  const back = screen.getByRole('button', {name: 'browser back'});
  back.addEventListener('mousedown', press => press.preventDefault(), {once: true});
  await userEvent.click(back);
};

export const clockChoice = {
  opener,
  opens,
  title: (): HTMLElement => clockMenuPart('heading', 'Clock'),
  ofKind: (kind: 'no clock' | 'whole game' | 'each move'): Promise<void> =>
    onceOpen(() => userEvent.click(clockMenuPart('radio', kind))),
  startingWith: (typed: string): Promise<void> => types('Each player starts with', typed),
  startingWithField,
  empties: (): Promise<void> => onceOpen(() => userEvent.clear(startingWithField())),
  deletesDigit: (): Promise<void> => deletesDigits(1),
  deletesDigits,
  typesOn: (typed: string): Promise<void> => onceOpen(() => userEvent.type(startingWithField(), typed)),
  addsNothing: (): Promise<void> => onceOpen(() => userEvent.clear(clockMenuPart('spinbutton', 'Added after each move'))),
  goesBackWhileTyping,
  leavesField: (): Promise<void> => userEvent.tab(),
  startingWithSeconds: (seconds: string): Promise<void> => picks('Each player starts with', seconds),
  inUnit: (unit: string): Promise<void> => picks('Unit', unit),
  adding: (typed: string): Promise<void> => types('Added after each move', typed),
  lasting: (days: string): Promise<void> => picks('Each move may take up to', days),
  says: (words: string): HTMLElement => screen.getByText(words),
  saysIfAny: (words: string): HTMLElement | null => screen.queryByText(words)
};
