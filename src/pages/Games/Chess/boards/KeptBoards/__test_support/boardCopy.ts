import {screen, within} from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import {chessDashboard} from '../../../ChessClub/ChessDashboard/__test_support/chessDashboard';

const named = {name: 'Copy to my boards'};

const button = async (): Promise<HTMLElement> =>
  within((await chessDashboard.cards('Anonymous boards on this browser'))[0]).getByRole('button', named);

export const boardCopy = {
  button,
  asksForTheOneOffered: async (): Promise<void> => userEvent.click(await screen.findByRole('button', named)),
  asksForOne: async (): Promise<void> => userEvent.click(await button()),
  offersIfAny: (): HTMLElement[] => screen.queryAllByRole('button', named),
  refusalSaid: (): Promise<HTMLElement> => screen.findByText('This browser did not let this site copy the game.')
};
