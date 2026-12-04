import {screen, within} from '@testing-library/react';

const thePart = (): Promise<HTMLElement> => screen.findByRole('region', {name: 'The order changes'});

export const theOrderChanges = {
  place: async (): Promise<HTMLElement> => within(await thePart()).getByText(/^Drag sort · part \d+ of \d+$/)
};
