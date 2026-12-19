import {screen, within} from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import {not} from '@ryandur/sand';

const boards = async (): Promise<HTMLElement> => screen.findByRole('list', {name: 'Boards'});

const part = (name: string): Promise<HTMLElement> => screen.findByRole('region', {name});

const says = (words: string): Promise<HTMLElement> => screen.findByText(words);

const starts = async (): Promise<void> => userEvent.click(await screen.findByRole('link', {name: 'Start a game'}));

const cards = async (): Promise<HTMLElement[]> => {
  const list = await boards();
  return within(list).getAllByRole('listitem').filter(item => item.parentElement === list);
};

const pictures = async (): Promise<(string | null)[]> =>
  within(await boards()).getAllByRole('img').map(picture => picture.getAttribute('aria-label'));

const continuesTheFirst = async (): Promise<void> =>
  userEvent.click(within((await cards())[0]).getByRole('link', {name: 'Continue'}));

const viewsTheFirst = async (): Promise<void> =>
  userEvent.click(within((await cards())[0]).getByRole('link', {name: 'View'}));

const tagsOfTheFirst = async (): Promise<(string | null)[]> =>
  within(within((await cards())[0]).getByRole('list', {name: 'How this game was set up'})).getAllByRole('listitem')
    .map(tag => tag.textContent);

const hasNoBoards = (): boolean => not(screen.queryAllByRole('list', {name: 'Boards'}).length);

export const chessDashboard = {part, says, starts, cards, pictures, continuesTheFirst, viewsTheFirst, tagsOfTheFirst,
  hasNoBoards};
