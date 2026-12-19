import {screen, within} from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import {has} from '@ryandur/sand';
import {chessDashboard} from './chessDashboard';

const named = {name: 'Remove this game? It cannot be brought back.'};

const refusal = 'This browser did not let this site remove the game.';

const card = async (at: number): Promise<HTMLElement> => (await chessDashboard.cards())[at];

const shown = (): Promise<HTMLElement> => screen.findByRole('group', named);

const asker = async (at: number): Promise<HTMLElement> => within(await card(at)).getByRole('button', {name: 'Remove'});

const keepButton = (): Promise<HTMLElement> => screen.findByRole('button', {name: 'Keep it'});

const removeButton = async (): Promise<HTMLElement> => within(await shown()).getByRole('button', {name: 'Remove'});

const asksAbout = async (at: number): Promise<void> => userEvent.click(await asker(at));

const askedOn = async (): Promise<boolean[]> =>
  (await chessDashboard.cards()).map(kept => has(within(kept).queryAllByRole('group', named)));

const leavesAWayInto = async (at: number): Promise<boolean> =>
  has(within(await card(at)).queryAllByRole('link', {name: 'Continue'}));

const keepsIt = async (): Promise<void> => userEvent.click(await keepButton());

const removesIt = async (): Promise<void> => userEvent.click(await removeButton());

const removesTheFirst = async (): Promise<void> => {
  await asksAbout(0);
  await removesIt();
};

const refusalSaid = (): HTMLElement => screen.getByText(refusal);

export const removalQuestion = {
  shown, asker, keepButton, removeButton, asksAbout, askedOn, leavesAWayInto, keepsIt, removesIt, removesTheFirst,
  refusal, refusalSaid
};
