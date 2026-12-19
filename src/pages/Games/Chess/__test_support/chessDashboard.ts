import {screen, within} from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import {computeAccessibleName} from 'dom-accessibility-api';
import {has, is, not} from '@ryandur/sand';

const boards = async (): Promise<HTMLElement> => screen.findByRole('list', {name: 'Boards'});

const part = (name: string): Promise<HTMLElement> => screen.findByRole('region', {name});

const says = (words: string): Promise<HTMLElement> => screen.findByText(words);

const starts = async (): Promise<void> => userEvent.click(await screen.findByRole('link', {name: 'Start a game'}));

const cards = async (): Promise<HTMLElement[]> =>
  within(await boards()).getAllByRole('listitem').filter(item => is(within(item).queryAllByRole('heading').length));

const diagrams = async (): Promise<string[]> =>
  within(await boards()).getAllByRole('img').map(diagram => computeAccessibleName(diagram));

const linkOfTheFirst = async (): Promise<HTMLElement> => within((await cards())[0]).getByRole('link');

const continuesTheFirst = async (): Promise<void> =>
  userEvent.click(within((await cards())[0]).getByRole('link', {name: 'Continue'}));

const replaysTheFirst = async (): Promise<void> =>
  userEvent.click(within((await cards())[0]).getByRole('link', {name: 'Replay'}));

const tagsOfTheFirst = async (): Promise<(string | null)[]> =>
  within(within((await cards())[0]).getByRole('list', {name: 'How this game was set up'})).getAllByRole('listitem')
    .map(tag => tag.textContent);

const question = {name: 'Remove this game?'};

const asksToRemove = async (at: number): Promise<void> =>
  userEvent.click(within((await cards())[at]).getByRole('button', {name: 'Remove'}));

const asksOn = async (): Promise<boolean[]> =>
  (await cards()).map(card => has(within(card).queryAllByRole('group', question)));

const keepsIt = async (): Promise<void> => userEvent.click(await screen.findByRole('button', {name: 'Keep it'}));

const removesIt = async (): Promise<void> =>
  userEvent.click(within(await screen.findByRole('group', question)).getByRole('button', {name: 'Remove'}));

const removesTheFirst = async (): Promise<void> => {
  await asksToRemove(0);
  await removesIt();
};

const boardsHeading = (): Promise<HTMLElement> => screen.findByRole('heading', {name: 'Boards'});

const heard = (): string[] => within(screen.getByRole('region', {name: 'Boards'})).getAllByRole('status')
  .map(({textContent}) => textContent).filter(has);

const hasNoBoards = (): boolean => not(screen.queryAllByRole('list', {name: 'Boards'}).length);

export const chessDashboard = {part, says, starts, cards, diagrams, continuesTheFirst, replaysTheFirst, tagsOfTheFirst,
  linkOfTheFirst, hasNoBoards, asksToRemove, asksOn, keepsIt, removesIt, removesTheFirst, boardsHeading, heard};
