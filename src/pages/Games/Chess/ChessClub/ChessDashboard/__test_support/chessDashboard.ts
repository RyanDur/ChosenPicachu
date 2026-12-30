import {screen, within} from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import {computeAccessibleName} from 'dom-accessibility-api';
import {has, is, not} from '@ryandur/sand';

export type BoardsListed = 'Your boards' | 'Anonymous boards on this browser';

const anonymous: BoardsListed = 'Anonymous boards on this browser';

const boards = async (listed: BoardsListed): Promise<HTMLElement> => screen.findByRole('list', {name: listed});

const part = (name: string): Promise<HTMLElement> => screen.findByRole('region', {name});

const says = (words: string | RegExp): Promise<HTMLElement> => screen.findByText(words);

const playHeading = (): HTMLElement => screen.getByRole('heading', {name: 'Play'});

const showsOnThePage = (words: string): Promise<HTMLElement> => screen.findByText(words, {ignore: 'output, output *'});

const starts = async (): Promise<void> => userEvent.click(await screen.findByRole('link', {name: 'Start a game'}));

const cards = async (listed: BoardsListed = anonymous): Promise<HTMLElement[]> =>
  within(await boards(listed)).getAllByRole('listitem').filter(item => is(within(item).queryAllByRole('heading').length));

const diagrams = async (listed: BoardsListed = anonymous): Promise<string[]> =>
  within(await boards(listed)).getAllByRole('img').map(diagram => computeAccessibleName(diagram));

const diagramSaid = (words: string): Promise<HTMLElement> => screen.findByRole('img', {name: words});

const linkOfTheFirst = async (): Promise<HTMLElement> => within((await cards())[0]).getByRole('link');

const continuesTheFirst = async (): Promise<void> =>
  userEvent.click(within((await cards())[0]).getByRole('link', {name: 'Continue'}));

const continuesTheFirstByKeyboard = async (): Promise<void> => {
  within((await cards())[0]).getByRole('link', {name: 'Continue'}).focus();
  await userEvent.keyboard('{Enter}');
};

const replaysTheFirst = async (listed: BoardsListed = anonymous): Promise<void> =>
  userEvent.click(within((await cards(listed))[0]).getByRole('link', {name: 'Replay'}));

const tagsOfTheFirst = async (listed: BoardsListed = anonymous): Promise<(string | null)[]> =>
  within(within((await cards(listed))[0]).getByRole('list', {name: 'How this game was set up'})).getAllByRole('listitem')
    .map(tag => tag.textContent);

const timeOfTheFirst = async (listed: BoardsListed = anonymous): Promise<string | null> =>
  within((await cards(listed))[0]).getByText(/ left$| for this move$/).textContent;

const boardsHeading = (): Promise<HTMLElement> => screen.findByRole('heading', {name: 'Boards'});

const heard = (): string[] => within(screen.getByRole('region', {name: 'Boards'})).getAllByRole('status')
  .map(({textContent}) => textContent).filter(has);

const asksToSignIn = async (): Promise<void> =>
  userEvent.click(await within(await part('Boards')).findByRole('button', {name: 'Sign in'}));

const eitherList = /^Your boards$|^Anonymous boards on this browser$/;

const hasNoBoards = (): boolean => not(screen.queryAllByRole('list', {name: eitherList}).length);

const headings = async (): Promise<(string | null)[]> =>
  within(await part('Boards')).getAllByRole('heading').map(({textContent}) => textContent);

const saysIfAny = (words: string | RegExp): HTMLElement | null => screen.queryByText(words);

const firstOf = async (listed: BoardsListed): Promise<HTMLElement> => (await cards(listed))[0];

const wordsOn = (card: HTMLElement, words: string): HTMLElement => within(card).getByText(words);

const headingOf = (card: HTMLElement, name: string): HTMLElement => within(card).getByRole('heading', {name});

const linkOf = (card: HTMLElement): HTMLElement => within(card).getByRole('link');

const continueOf = (card: HTMLElement): HTMLElement => within(card).getByRole('link', {name: 'Continue'});

const replayOf = (card: HTMLElement): HTMLElement => within(card).getByRole('link', {name: 'Replay'});

const removeOf = (card: HTMLElement): HTMLElement | null => within(card).queryByRole('button', {name: 'Remove'});

const removeOffered = (card: HTMLElement): Promise<HTMLElement> => within(card).findByRole('button', {name: 'Remove'});

const keepItOf = (card: HTMLElement): HTMLElement | null => within(card).queryByRole('button', {name: 'Keep it'});

const removes = async (card: HTMLElement): Promise<void> =>
  userEvent.click(within(card).getByRole('button', {name: 'Remove'}));

const continues = async (card: HTMLElement): Promise<void> => userEvent.click(continueOf(card));

export const chessDashboard = {
  part, says, playHeading, showsOnThePage, saysIfAny, headings, starts, cards, diagrams, diagramSaid,
  continuesTheFirst, continuesTheFirstByKeyboard, asksToSignIn, replaysTheFirst, tagsOfTheFirst, timeOfTheFirst,
  linkOfTheFirst, hasNoBoards, boardsHeading, heard, firstOf, wordsOn, headingOf, linkOf, continueOf, replayOf,
  removeOf, removeOffered, keepItOf, removes, continues
};
