import {within} from '@testing-library/react';
import {roleText} from '@__test_support/roleText';
import {chessClub} from '../../ChessClub/__test_support/chessClub';

export const challengeArrival = {
  announces: async (words: string): Promise<HTMLElement> =>
    within(await roleText.find(await chessClub.found(), 'status', words)).getByText(words),
  saysIfAny: async (words: string): Promise<HTMLElement | null> => roleText.ifAny(await chessClub.found(), words)
};
