import {computeAccessibleName} from 'dom-accessibility-api';
import {screen, within} from '@testing-library/react';

const thePart = (): Promise<HTMLElement> => screen.findByRole('region', {name: 'A list item that drags'});

export const listItemThatDrags = {
  place: async (): Promise<HTMLElement> => within(await thePart()).getByText(/^Drag sort · part \d+ of \d+$/),
  opening: async (): Promise<HTMLElement> => within(await thePart()).getByText(/^One attribute lets the browser /),
  partsIn: async (group: string): Promise<(string | null)[][]> =>
    within(await screen.findByRole('list', {name: group})).getAllByRole('link')
      .map(anchor => [computeAccessibleName(anchor), anchor.getAttribute('href')])
};
