import {screen, within} from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import {computeAccessibleName} from 'dom-accessibility-api';
import {has} from '@ryandur/sand';
import {Paths} from '@navigation';
import {roleText} from '@__test_support/roleText';
import {chessClub} from '../../../ChessClub/__test_support/chessClub';

const tabs = (): Promise<HTMLElement> => screen.findByRole('navigation', {name: 'Chess club'});

const opens = async (name: 'Games' | 'Friends'): Promise<void> =>
  userEvent.click(within(await tabs()).getByRole('link', {name}));

const list = (): Promise<HTMLElement> => screen.findByRole('table', {name: 'Who you follow'});

const row = async (friend: string): Promise<HTMLElement> =>
  within(await list()).getByRole('row', {name: new RegExp(`^${friend}( |$)`)});

const saysBeside = async (friend: string, words: string): Promise<HTMLElement> =>
  within(await row(friend)).getByRole('cell', {name: words});

const under = (heading: string) => async (friend: string): Promise<string | null> => {
  const table = within(await list());
  const column = table.getAllByRole('columnheader').indexOf(table.getByRole('columnheader', {name: heading}));
  const across = within(await row(friend));
  return [across.getByRole('rowheader'), ...across.getAllByRole('cell')][column].textContent;
};

const names = async (): Promise<(string | null)[]> =>
  within(await list()).getAllByRole('rowheader').map(({textContent}) => textContent);

const pages = (): HTMLElement => screen.getByRole('navigation', {name: 'Pages of your list'});

const page = (name: string): HTMLElement => within(pages()).getByRole('link', {name});

const field = (): Promise<HTMLElement> => screen.findByRole('searchbox', {name: 'Search your list and Lichess'});

const searchesFor = async (words: string): Promise<void> => {
  await userEvent.clear(await field());
  await userEvent.type(await field(), words);
};

const keepsTyping = async (letters: string): Promise<void> => userEvent.type(await field(), letters);

const typesAt = async (caret: number, letters: string): Promise<void> =>
  userEvent.type(await field(), letters, {initialSelectionStart: caret, initialSelectionEnd: caret});

const typesAtCaret = async (letters: string): Promise<void> => {
  await field();
  await userEvent.keyboard(letters);
};

const leavesSearch = async (): Promise<void> => {
  await field();
  await userEvent.tab();
};

const followButton = (name: string): Promise<HTMLElement> => screen.findByRole('button', {name: `Follow ${name}`});

export const friends = {
  challengeLink: async (name: string): Promise<HTMLElement> =>
    within(await row(name)).getByRole('link', {name: `Challenge ${name}`}),
  challengeLinks: async (): Promise<string[]> =>
    within(await list()).getAllByRole('link', {name: /^Challenge /}).map(link => computeAccessibleName(link)),
  challenges: async (name: string): Promise<void> =>
    userEvent.click(within(await row(name)).getByRole('link', {name: `Challenge ${name}`})),
  challengesInNewTab: async (name: string): Promise<void> => {
    const user = userEvent.setup();
    await user.keyboard('{Control>}');
    await user.click(within(await row(name)).getByRole('link', {name: `Challenge ${name}`}));
    await user.keyboard('{/Control}');
  },
  field,
  searchesFor,
  keepsTyping,
  typesAt,
  typesAtCaret,
  leavesSearch,
  followButton,
  offered: (): (string | null)[] =>
    screen.queryAllByRole('button', {name: /^Follow /}).map(button => button.getAttribute('aria-label')),
  follows: async (name: string): Promise<void> => userEvent.click(await followButton(name)),
  address: `${Paths.games}?games-tab=friends`,
  opens,
  tabs,
  current: async (): Promise<(string | null)[]> =>
    within(await tabs()).queryAllByRole('link', {current: 'page'}).map(({textContent}) => textContent),
  tabsIfAny: (): HTMLElement | null => screen.queryByRole('navigation', {name: 'Chess club'}),
  list,
  listIfAny: (): HTMLElement | null => screen.queryByRole('table', {name: 'Who you follow'}),
  landing: (): Promise<HTMLElement> => screen.findByRole('region', {name: 'Who you follow'}),
  heard: (): (string | null)[] =>
    screen.getAllByRole('status', {name: ''}).map(({textContent}) => textContent).filter(words => has(words)),
  announces: async (words: string): Promise<HTMLElement> => roleText.find(await chessClub.found(), 'status', words),
  saysIfAny: async (words: string): Promise<HTMLElement | null> =>
    roleText.ifAny(await chessClub.found(), words),
  parts: (): HTMLElement[] => screen.getAllByRole('region', {name: 'Who you follow'}),
  names,
  row,
  saysBeside,
  columns: async (): Promise<(string | null)[]> =>
    within(await list()).getAllByRole('columnheader').map(({textContent}) => textContent),
  now: under('now'),
  rapid: under('rapid'),
  lastPlayed: under('last played'),
  page,
  pagesIfAny: (): HTMLElement | null => screen.queryByRole('navigation', {name: 'Pages of your list'}),
  turnsTo: (name: string): Promise<void> => userEvent.click(page(name)),
  approval: (): Promise<HTMLElement> => screen.findByRole('button', {name: 'Continue with Lichess'}),
  approvalIfAny: (): HTMLElement | null => screen.queryByRole('button', {name: 'Continue with Lichess'}),
  asksLichess: async (): Promise<void> =>
    userEvent.click(await screen.findByRole('button', {name: 'Continue with Lichess'}))
};
