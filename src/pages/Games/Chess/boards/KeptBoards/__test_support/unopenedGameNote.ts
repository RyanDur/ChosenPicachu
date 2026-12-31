import {within} from '@testing-library/react';
import {chessDashboard} from '../../../ChessClub/ChessDashboard/__test_support/chessDashboard';

const unopenedNoteOnly = {selector: 'p, output'};

const boards = (): Promise<HTMLElement> => chessDashboard.part('Boards');

export const unopenedGameNote = {
  says: async (words: string): Promise<HTMLElement> => within(await boards()).findByText(words, unopenedNoteOnly),
  saysIfAny: async (words: string): Promise<HTMLElement | null> =>
    within(await boards()).queryByText(words, unopenedNoteOnly)
};
