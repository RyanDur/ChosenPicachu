import {screen, within} from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import {not} from '@ryandur/sand';
import {chessGame} from '../../../ChessGame/__test_support/chessGame';

const open = async (): Promise<void> =>
  userEvent.click(within(await chessGame.gameFound()).getByRole('button', {name: 'Game'}));

const shownIfAny = (): HTMLElement | null => screen.queryByRole('list', {name: 'Game'});

const opened = async (): Promise<HTMLElement> => {
  if (not(shownIfAny())) await open();
  return screen.getByRole('list', {name: 'Game'});
};

const offers = async (): Promise<(string | null)[]> =>
  within(await opened()).getAllByRole('listitem').map(entry => entry.textContent);

const choiceOnShow = (choice: string): HTMLElement => screen.getByRole('button', {name: choice});

const choiceOnShowIfAny = (choice: string): HTMLElement | null => screen.queryByRole('button', {name: choice});

const choose = async (choice: string): Promise<void> => {
  await userEvent.click(within(await opened()).getByRole('button', {name: choice}));
};

const follow = async (choice: string): Promise<void> => {
  await userEvent.click(within(await opened()).getByRole('link', {name: choice}));
};

export const gameMenu = {offers, open, choiceOnShow, choiceOnShowIfAny, choose, follow};
