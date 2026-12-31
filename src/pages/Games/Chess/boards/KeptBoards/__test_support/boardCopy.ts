import {screen, within} from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import {roleText} from '@__test_support/roleText';
import {chessDashboard} from '../../../ChessClub/ChessDashboard/__test_support/chessDashboard';
import {keptBoards} from './keptBoards';

const named = {name: 'Copy to my boards'};

const button = async (): Promise<HTMLElement> =>
  within((await chessDashboard.cards('Anonymous boards on this browser'))[0]).getByRole('button', named);

export const boardCopy = {
  button,
  asksForOfferedOne: async (): Promise<void> => userEvent.click(await screen.findByRole('button', named)),
  asksForOne: async (): Promise<void> => userEvent.click(await button()),
  offersIfAny: (): HTMLElement[] => screen.queryAllByRole('button', named),
  refusalSaid: (): Promise<HTMLElement> => screen.findByText('This browser did not let this site copy the game.'),
  saysIfAny: async (words: string): Promise<HTMLElement | null> => roleText.ifAny(await keptBoards.found(), words)
};
