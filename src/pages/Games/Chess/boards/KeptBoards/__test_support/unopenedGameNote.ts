import {roleText} from '@__test_support/roleText';
import {chessDashboard} from '../../../ChessClub/ChessDashboard/__test_support/chessDashboard';

const boards = (): Promise<HTMLElement> => chessDashboard.part('Boards');

export const unopenedGameNote = {
  says: async (words: string): Promise<HTMLElement> => roleText.find(await boards(), 'paragraph', words),
  saysIfAny: async (words: string): Promise<HTMLElement | null> => roleText.ifAny(await boards(), 'paragraph', words),
  announces: async (words: string): Promise<HTMLElement> => roleText.find(await boards(), 'status', words),
  announcesIfAny: async (words: string): Promise<HTMLElement | null> => roleText.ifAny(await boards(), 'status', words)
};
