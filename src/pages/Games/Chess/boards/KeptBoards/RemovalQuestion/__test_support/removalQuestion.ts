import {screen, within} from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import {is} from '@ryandur/sand';
import {roleText} from '@__test_support/roleText';
import {BoardsListed, chessDashboard} from '../../../../ChessClub/ChessDashboard/__test_support/chessDashboard';

const named = {name: 'Remove this game? It cannot be brought back.'};

const refusal = 'This browser did not let this site remove the game.';

const card = async (at: number, listed?: BoardsListed): Promise<HTMLElement> =>
  (await chessDashboard.cards(listed))[at];

const shown = (): Promise<HTMLElement> => screen.findByRole('group', named);

const forComputerGame = (): Promise<HTMLElement> =>
  screen.findByRole('group', {name: 'Remove this game from this browser? It stays open on Lichess.'});

const asker = async (at: number, listed?: BoardsListed): Promise<HTMLElement> =>
  within(await card(at, listed)).getByRole('button', {name: 'Remove'});

const keepButton = (): Promise<HTMLElement> => screen.findByRole('button', {name: 'Keep it'});

const removeButton = async (): Promise<HTMLElement> => within(await shown()).getByRole('button', {name: 'Remove'});

const asksAbout = async (at: number, listed?: BoardsListed): Promise<void> =>
  userEvent.click(await asker(at, listed));

const askedOn = async (listed?: BoardsListed): Promise<boolean[]> =>
  (await chessDashboard.cards(listed)).map(kept => is(within(kept).queryAllByRole('group', named).length));

const leavesWayInto = async (at: number): Promise<boolean> =>
  is(within(await card(at)).queryAllByRole('link', {name: 'Continue'}).length);

const keepsIt = async (): Promise<void> => userEvent.click(await keepButton());

const removesIt = async (): Promise<void> => userEvent.click(await removeButton());

const removesComputerGame = async (): Promise<void> => {
  await asksAbout(0, 'Your boards');
  await userEvent.click(within(await forComputerGame()).getByRole('button', {name: 'Remove'}));
};

const removesFirst = async (): Promise<void> => {
  await asksAbout(0);
  await removesIt();
};

const refusalSaid = async (): Promise<HTMLElement> =>
  within(await roleText.find(await shown(), 'status', refusal)).getByText(refusal);

export const removalQuestion = {
  shown, forComputerGame,
  asker, keepButton, removeButton, asksAbout, askedOn, leavesWayInto, keepsIt,
  removesIt, removesFirst, removesComputerGame,
  refusal, refusalSaid
};
