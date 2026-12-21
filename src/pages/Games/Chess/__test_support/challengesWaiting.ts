import {screen, waitFor, within} from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import {not} from '@ryandur/sand';
import {sentChallenges} from '../lichess/__test_support/sentChallenges';

const card = async (who = 'marco_egret'): Promise<HTMLElement> => {
  const cards = await within(await screen.findByRole('region', {name: 'Waiting for you'})).findAllByRole('listitem');
  const theirs = cards.filter(item => within(item).queryByRole('heading', {name: `${who} challenges you`}));
  expect(theirs).toHaveLength(1);
  return theirs[0];
};

const names = async (): Promise<(string | null)[]> =>
  within(await screen.findByRole('region', {name: 'Waiting for you'}))
    .getAllByRole('heading', {level: 4}).map(({textContent}) => textContent);

const tags = async (who?: string): Promise<(string | null)[]> =>
  within(within(await card(who)).getByRole('list', {name: 'The game they propose'})).getAllByRole('listitem')
    .map(({textContent}) => textContent);

const board = async (): Promise<string | null> =>
  within(await card()).getByRole('img').getAttribute('aria-label');

const areNone = (): boolean => not(screen.queryByRole('region', {name: 'Waiting for you'}));

const gamesTab = (name: string): Promise<HTMLElement> =>
  within(screen.getByRole('navigation', {name: 'Chess club'})).findByRole('link', {name});

const said = (words: string): Promise<HTMLElement> => screen.findByText(words, {selector: 'output'});

const arrival = (words: string): Promise<HTMLElement> => screen.findByText(words);

const arrivalIfAny = (words: string): HTMLElement | null => screen.queryByText(words);

const button = async (name: string, who?: string): Promise<HTMLElement> =>
  within(await card(who)).getByRole('button', {name});

const buttonNames = async (): Promise<(string | null)[]> =>
  within(await card()).queryAllByRole('button').map(({textContent}) => textContent);

const presses = async (name: string, who?: string): Promise<void> => userEvent.click(await button(name, who));

const declinesSaying = async (reason: string): Promise<void> => {
  await presses('Decline with a reason');
  await userEvent.click(within(await card()).getByRole('button', {name: reason, hidden: true}));
};

type Stream = {readonly sends: (line: ReturnType<typeof sentChallenges.waiting>) => void};

const startsAndIsHeardByTheNextArrival = async (stream: Stream): Promise<void> => {
  stream.sends(sentChallenges.gameStarts('Xe0KZgVJ'));
  await waitFor(() => expect(areNone()).toBe(true));
  stream.sends(sentChallenges.waiting({id: 'bbbbbbbb', from: 'iris_mori'}));
  expect(await names()).toEqual(['iris_mori challenges you']);
};

export const challengesWaiting = {
  card, names, tags, board, areNone, gamesTab, said, arrival, arrivalIfAny, button, buttonNames, presses,
  declinesSaying, startsAndIsHeardByTheNextArrival
};
