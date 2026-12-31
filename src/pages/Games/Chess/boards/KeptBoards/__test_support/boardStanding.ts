import {within} from '@testing-library/react';
import {chessDashboard} from '../../../ChessClub/ChessDashboard/__test_support/chessDashboard';

export const boardStanding = {
  saysOnFirst: async (words: string): Promise<HTMLElement> =>
    within(await chessDashboard.firstOf('Your boards')).findByText(words)
};
