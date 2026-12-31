import {roleText} from '@__test_support/roleText';
import {chessDashboard} from '../../../ChessClub/ChessDashboard/__test_support/chessDashboard';

const boards = (): Promise<HTMLElement> => chessDashboard.part('Boards');

export const goneGameNote = {
  says: async (words: string): Promise<HTMLElement> => roleText.find(await boards(), 'status', words),
  saysIfAny: async (words: string): Promise<HTMLElement | null> => roleText.ifAny(await boards(), 'status', words)
};
