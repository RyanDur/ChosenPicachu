import {within} from '@testing-library/react';
import {chessDashboard} from '../../../ChessClub/ChessDashboard/__test_support/chessDashboard';

const goneNoteOnly = {selector: 'output span'};

const boards = (): Promise<HTMLElement> => chessDashboard.part('Boards');

export const goneGameNote = {
  says: async (words: string): Promise<HTMLElement> => within(await boards()).findByText(words, goneNoteOnly),
  saysIfAny: async (words: string): Promise<HTMLElement | null> =>
    within(await boards()).queryByText(words, goneNoteOnly)
};
