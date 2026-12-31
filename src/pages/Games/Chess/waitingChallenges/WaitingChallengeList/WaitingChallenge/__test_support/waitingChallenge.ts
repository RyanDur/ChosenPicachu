import {within} from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import {roleText} from '@__test_support/roleText';
import {waitingChallengeList} from '../../__test_support/waitingChallengeList';

const found = async (who = 'marco_egret'): Promise<HTMLElement> => {
  const cards = await within(await waitingChallengeList.found()).findAllByRole('listitem');
  const theirs = cards.filter(item => within(item).queryByRole('heading', {name: `${who} challenges you`}));
  expect(theirs).toHaveLength(1);
  return theirs[0];
};

const tags = async (who?: string): Promise<(string | null)[]> =>
  within(within(await found(who)).getByRole('list', {name: 'The game they propose'})).getAllByRole('listitem')
    .map(({textContent}) => textContent);

const board = async (): Promise<string | null> =>
  within(await found()).getByRole('img').getAttribute('aria-label');

const says = async (words: string): Promise<HTMLElement> => roleText.find(await found(), 'paragraph', words);

const announces = async (words: string): Promise<HTMLElement> => roleText.find(await found(), 'status', words);

const button = async (name: string, who?: string): Promise<HTMLElement> =>
  within(await found(who)).getByRole('button', {name});

const buttonNames = async (): Promise<(string | null)[]> =>
  within(await found()).queryAllByRole('button').map(({textContent}) => textContent);

const presses = async (name: string, who?: string): Promise<void> => userEvent.click(await button(name, who));

const declinesSaying = async (reason: string): Promise<void> => {
  await presses('Decline with a reason');
  await userEvent.click(within(await found()).getByRole('button', {name: reason}));
};

export const waitingChallenge = {
  found, tags, board, says, announces, button, buttonNames, presses, declinesSaying
};
