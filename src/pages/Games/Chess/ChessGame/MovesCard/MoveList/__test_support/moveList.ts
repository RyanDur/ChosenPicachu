import {within} from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import {computeAccessibleName} from 'dom-accessibility-api';
import {movesCard} from '../../__test_support/movesCard';

const heard = async (): Promise<string[][]> =>
  within(await movesCard.found()).getAllByRole('row').slice(1).map(row => [
    ...within(row).getAllByRole('rowheader').map(number => computeAccessibleName(number)),
    ...within(row).getAllByRole('button').map(move => computeAccessibleName(move))
  ]);

const move = async (name: string): Promise<HTMLElement> => within(await movesCard.found()).getByRole('button', {name});

const moveOnceListed = async (name: string): Promise<HTMLElement> =>
  within(await movesCard.found()).findByRole('button', {name});

const tabInto = async (): Promise<void> => {
  within(await movesCard.found()).getByRole('button', {name: 'Game'}).focus();
  await userEvent.tab();
};

const pointAt = async (name: string): Promise<void> => userEvent.hover(await move(name));

const pointAwayFrom = async (name: string): Promise<void> => userEvent.unhover(await move(name));

const press = async (name: string): Promise<void> => userEvent.click(await move(name));

const wordsOf = async (words: string): Promise<HTMLElement> => within(await movesCard.found()).getByText(words);

const hasFocus = async (): Promise<boolean> =>
  within(await movesCard.found()).getByRole('region', {name: 'Moves so far'}).contains(document.activeElement);

const key = async (name: 'ArrowLeft' | 'ArrowRight' | 'ArrowUp' | 'ArrowDown' | 'Home' | 'End'): Promise<void> => {
  await userEvent.keyboard(`{${name}}`);
};

export const moveList = {
  heard, move, moveOnceListed, tabInto, pointAt, pointAwayFrom, press, wordsOf, hasFocus, key
};
