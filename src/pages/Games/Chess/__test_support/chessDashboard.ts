import {screen, within} from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import {empty} from '@ryandur/sand';

const boards = async (): Promise<HTMLElement> => screen.findByRole('list', {name: 'Boards'});

const says = (words: string): Promise<HTMLElement> => screen.findByText(words);

const starts = async (): Promise<void> => userEvent.click(await screen.findByRole('link', {name: 'Start a game'}));

const cards = async (): Promise<HTMLElement[]> => within(await boards()).getAllByRole('listitem');

const pictures = async (): Promise<(string | null)[]> =>
  within(await boards()).getAllByRole('img').map(picture => picture.getAttribute('aria-label'));

const continuesTheFirst = async (): Promise<void> =>
  userEvent.click(within((await cards())[0]).getByRole('link', {name: 'Continue'}));

const hasNoBoards = (): boolean => empty(screen.queryAllByRole('list', {name: 'Boards'}));

export const chessDashboard = {says, starts, cards, pictures, continuesTheFirst, hasNoBoards};
