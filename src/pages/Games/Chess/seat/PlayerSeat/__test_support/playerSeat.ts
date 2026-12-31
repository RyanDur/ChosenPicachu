import {screen} from '@testing-library/react';
import {roleText} from '@__test_support/roleText';

// Testing Library calls the chess club's own header a banner too, and a browser doesn't
const siteHeader = async (): Promise<HTMLElement> => (await screen.findAllByRole('banner'))[0];

export const playerSeat = {
  announces: async (words: string): Promise<HTMLElement> => roleText.find(await siteHeader(), 'status', words)
};
