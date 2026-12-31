import {screen, within} from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import {roleText} from '@__test_support/roleText';
import {chessDashboard} from '../../../ChessClub/ChessDashboard/__test_support/chessDashboard';
import {keptBoards} from './keptBoards';

const named = {name: 'Copy to my boards'};

const card = (): Promise<HTMLElement> => chessDashboard.firstOf('Anonymous boards on this browser');

const button = async (): Promise<HTMLElement> => within(await card()).getByRole('button', named);

const refusal = 'This browser did not let this site copy the game.';

export const boardCopy = {
  button,
  asksForOfferedOne: async (): Promise<void> => userEvent.click(await screen.findByRole('button', named)),
  asksForOne: async (): Promise<void> => userEvent.click(await button()),
  offersIfAny: (): HTMLElement[] => screen.queryAllByRole('button', named),
  refusalSaid: async (): Promise<HTMLElement> =>
    within(await roleText.find(await card(), 'status', refusal)).getByText(refusal),
  saysIfAny: async (words: string): Promise<HTMLElement | null> => roleText.ifAny(await keptBoards.found(), words)
};
