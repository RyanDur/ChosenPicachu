import {roleText} from '@__test_support/roleText';
import {chessDashboard} from '../../../ChessClub/ChessDashboard/__test_support/chessDashboard';

const found = (): Promise<HTMLElement> => chessDashboard.part('Boards');

export const keptBoards = {
  found,
  says: async (words: string): Promise<HTMLElement> => roleText.find(await found(), 'paragraph', words),
  announces: async (words: string): Promise<HTMLElement> => roleText.find(await found(), 'status', words)
};
