import {roleText} from '@__test_support/roleText';
import {chessDashboard} from '../../../ChessClub/ChessDashboard/__test_support/chessDashboard';

export const boardStanding = {
  saysOnFirst: async (words: string): Promise<HTMLElement> =>
    roleText.find(await chessDashboard.firstOf('Your boards'), 'paragraph', words)
};
