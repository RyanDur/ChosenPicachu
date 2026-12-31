import {roleText} from '@__test_support/roleText';
import {chessDashboard} from '../../../ChessClub/ChessDashboard/__test_support/chessDashboard';

const found = (): Promise<HTMLElement> => chessDashboard.part('Anonymous boards on this browser');

export const anonymousBoards = {
  says: async (words: string): Promise<HTMLElement> => roleText.find(await found(), 'paragraph', words),
  saysIfAny: async (words: string): Promise<HTMLElement | null> => roleText.ifAny(await found(), words)
};
