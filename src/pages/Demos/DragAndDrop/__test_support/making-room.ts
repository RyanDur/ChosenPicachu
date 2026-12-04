import {screen, within} from '@testing-library/react';

const thePart = (): Promise<HTMLElement> =>
  screen.findByRole('region', {name: 'Making room: as we hover, or on the drop'});

export const makingRoom = {
  place: async (): Promise<HTMLElement> => within(await thePart()).getByText(/^Drag sort · part \d+ of \d+$/)
};
