import {screen, within} from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import {computeAccessibleName} from 'dom-accessibility-api';

const pressesBeforeGivingUp = 100;

const found = (): Promise<HTMLElement> => screen.findByRole('group', {name: 'The board'});

const gameFound = (): Promise<HTMLElement> =>
  screen.findByRole('region', {name: 'A game of chess for two players at this screen'});

const clubFound = (): Promise<HTMLElement> => screen.findByRole('article', {name: 'Chess club'});

const clubHeading = (): Promise<HTMLElement> => screen.findByRole('heading', {level: 2, name: 'Chess club'});

const squareNames = async (): Promise<string[]> =>
  within(await found()).getAllByRole('button').map(square => computeAccessibleName(square));

const across = 8;

const rows = async (): Promise<string[][]> => {
  const names = await squareNames();
  return Array.from({length: names.length / across}, (_, row) => names.slice(row * across, (row + 1) * across));
};

const sideIn = (name: string): string => name.split(', ')[1].split(' ')[0];

const sidesNamed = async (): Promise<(string | null)[]> =>
  within(await screen.findByRole('list', {name: 'The two sides, left to right'}))
    .getAllByRole('listitem').map(side => side.textContent);

const square = async (name: string): Promise<HTMLElement> =>
  within(await found()).getByRole('button', {name: new RegExp(`^${name},`)});

const holdsFocus = async (): Promise<boolean> => (await found()).contains(document.activeElement);

const tabbedInto = async (board: HTMLElement, pressesLeft: number): Promise<void> => {
  if (board.contains(document.activeElement)) return;
  if (pressesLeft === 0) throw new Error('Tab never reached the board');
  await userEvent.tab();
  return tabbedInto(board, pressesLeft - 1);
};

const tabInto = async (): Promise<void> => tabbedInto(await found(), pressesBeforeGivingUp);

const step = async (key: 'ArrowLeft' | 'ArrowRight' | 'ArrowUp' | 'ArrowDown'): Promise<void> => {
  await userEvent.keyboard(`{${key}}`);
};

const stepHolding = async (modifier: 'Alt' | 'Control' | 'Meta', key: 'ArrowLeft' | 'ArrowRight'): Promise<void> => {
  await userEvent.keyboard(`{${modifier}>}{${key}}{/${modifier}}`);
};

const press = async (name: string): Promise<void> => userEvent.click(await square(name));

const pressAndSlideOff = async (name: string): Promise<void> => {
  await userEvent.pointer({keys: '[MouseLeft>]', target: await square(name)});
  await userEvent.pointer({keys: '[/MouseLeft]', target: await found()});
};

const tabOut = (): Promise<void> => userEvent.tab();

const tabBack = (): Promise<void> => userEvent.tab({shift: true});

export const chessBoard = {
  found, gameFound, clubFound, clubHeading, squareNames, rows, sideIn, sidesNamed, square, holdsFocus,
  tabInto, step, stepHolding, press, pressAndSlideOff, tabOut, tabBack
};
