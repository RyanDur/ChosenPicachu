import {roleText} from '@__test_support/roleText';
import {chessDashboard} from '../../../ChessClub/ChessDashboard/__test_support/chessDashboard';

const found = (): Promise<HTMLElement> => chessDashboard.part('Your boards');

export const ownBoards = {
  says: async (words: string): Promise<HTMLElement> => roleText.find(await found(), 'paragraph', words),
  saysIfAny: async (words: string | RegExp): Promise<HTMLElement | null> => roleText.ifAny(await found(), words),
  announces: async (words: string): Promise<HTMLElement> => roleText.find(await found(), 'status', words)
};
