import {roleText} from '@__test_support/roleText';
import {keptBoards} from './keptBoards';

export const unopenedGameNote = {
  says: async (words: string): Promise<HTMLElement> => roleText.find(await keptBoards.found(), 'paragraph', words),
  saysIfAny: async (words: string): Promise<HTMLElement | null> => roleText.ifAny(await keptBoards.found(), words),
  announces: async (words: string): Promise<HTMLElement> => roleText.find(await keptBoards.found(), 'status', words)
};
