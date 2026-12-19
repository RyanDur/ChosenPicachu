import {render, screen, within} from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import {createElement} from 'react';
import {Paths} from '@navigation';
import {TestApp} from '@__test_support/TestApp';
import {keptGames, KeptGame} from '../kept';

type Arrow = 'To the start of the game' | 'Back one move' | 'Forward one move' | 'To the end of the game';

const fourMoves: KeptGame = {
  id: 'finished',
  lastPlayed: 1,
  moves: [{from: 'e2', to: 'e4'}, {from: 'e7', to: 'e5'}, {from: 'g1', to: 'f3'}, {from: 'b8', to: 'c6'}],
  ending: {type: 'resigned', side: 'white'}
};

const opens = (address: string, kept: KeptGame): void => {
  keptGames.writeTo(window, kept);
  render(createElement(TestApp, {at: `${Paths.games}?games-board=${kept.id}${address}`}));
};

const opensFinished = (address = ''): void => opens(address, fourMoves);

const opensUnfinished = (address = ''): void => opens(address, {...fourMoves, ending: undefined});

const card = async (): Promise<HTMLElement> => screen.findByRole('region', {name: 'Moves'});

const title = async (): Promise<string | null> =>
  within(await card()).getByRole('heading', {level: 3}).textContent;

const arrow = async (name: Arrow): Promise<HTMLElement> => within(await card()).getByRole('button', {name});

const presses = async (name: Arrow): Promise<void> => userEvent.click(await arrow(name));

const pressesMove = async (name: string): Promise<void> =>
  userEvent.click(within(await card()).getByRole('button', {name}));

const marked = async (): Promise<(string | null)[]> =>
  within(await card()).getAllByRole('button', {current: true}).map(move => move.textContent);

const says = async (words: string): Promise<HTMLElement> => within(await card()).findByText(words);

const marker = async (): Promise<HTMLElement> => within(await card()).findByRole('slider', {name: 'Move shown'});

const controlsIfAny = (): HTMLElement | null => screen.queryByRole('group', {name: 'Go back through the game'});

const address = (): string | null => screen.getByLabelText('url search').textContent;

export const chessReplay = {
  opensFinished, opensUnfinished, title, arrow, presses, pressesMove, marked, says, marker, controlsIfAny, address
};
