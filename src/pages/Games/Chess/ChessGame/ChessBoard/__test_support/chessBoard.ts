import {screen, waitFor, within} from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import {computeAccessibleName} from 'dom-accessibility-api';
import {onTestFinished} from 'vitest';
import {tabKey} from '@__test_support/tabKey';

const squaresPerEdge = 8;

const found = (): Promise<HTMLElement> => screen.findByRole('group', {name: 'The board'});

const shown = (): HTMLElement => screen.getByRole('group', {name: 'The board'});

const squareNames = async (): Promise<string[]> =>
  within(await found()).getAllByRole('button').map(square => computeAccessibleName(square));

const square = async (name: string): Promise<HTMLElement> =>
  within(await found()).getByRole('button', {name: new RegExp(`^${name},`)});

const holdsFocus = async (): Promise<boolean> => (await found()).contains(document.activeElement);

const tabInto = async (): Promise<void> => tabKey.into(await found());

const step = async (key: 'ArrowLeft' | 'ArrowRight' | 'ArrowUp' | 'ArrowDown'): Promise<void> => {
  await userEvent.keyboard(`{${key}}`);
};

const focusesHeard = (): string[] => {
  const heard: string[] = [];
  const focused = ({target}: FocusEvent): void => {
    if (target instanceof Element) heard.push(computeAccessibleName(target));
  };
  document.addEventListener('focusin', focused);
  onTestFinished(() => document.removeEventListener('focusin', focused));
  return heard;
};

const stepToEdge = async (key: 'ArrowLeft' | 'ArrowRight' | 'ArrowUp' | 'ArrowDown'): Promise<void> => {
  await userEvent.keyboard(`{${key}}`.repeat(squaresPerEdge));
};

const stepHolding = async (modifier: 'Alt' | 'Control' | 'Meta', key: 'ArrowLeft' | 'ArrowRight'): Promise<void> => {
  await userEvent.keyboard(`{${modifier}>}{${key}}{/${modifier}}`);
};

const nameOf = async (name: string): Promise<string> => computeAccessibleName(await square(name));

// `waitFor` asks again the moment the page changes, before an effect can change it further
const nameWhenFirstShown = (name: string): Promise<string> => waitFor(() => computeAccessibleName(
  within(shown()).getByRole('button', {name: new RegExp(`^${name},`)})
));

const enter = async (): Promise<void> => {
  await userEvent.keyboard('{Enter}');
};

const escape = async (): Promise<void> => {
  await userEvent.keyboard('{Escape}');
};

const press = async (name: string): Promise<void> => userEvent.click(await square(name));

const pressAndSlideOff = async (name: string): Promise<void> => {
  await userEvent.pointer({keys: '[MouseLeft>]', target: await square(name)});
  await userEvent.pointer({keys: '[/MouseLeft]', target: await found()});
};

const pressInTurn = (...names: readonly string[]): Promise<void> =>
  names.reduce((pressed, name) => pressed.then(() => press(name)), Promise.resolve());

const tabOut = (): Promise<void> => userEvent.tab();

const tabBack = (): Promise<void> => userEvent.tab({shift: true});

export const chessBoard = {
  found, shown, squareNames, square, holdsFocus, nameOf, nameWhenFirstShown, tabInto, tabOut, tabBack, focusesHeard,
  step, stepToEdge, stepHolding, enter, escape, press, pressInTurn, pressAndSlideOff
};
