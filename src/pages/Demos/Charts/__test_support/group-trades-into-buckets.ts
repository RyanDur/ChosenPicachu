import {screen, within} from '@testing-library/react';

const thePart = (): Promise<HTMLElement> =>
  screen.findByRole('region', {name: 'Group trades into buckets, and let the script set the numbers'});

export const groupTradesIntoBuckets = {
  place: async (): Promise<HTMLElement> => within(await thePart()).getByText(/^Charts · part /),
  says: async (sentence: string): Promise<HTMLElement> => within(await thePart()).getByText(sentence)
};
