import {screen, within} from '@testing-library/react';
import userEvent from '@testing-library/user-event';

const section = (): Promise<HTMLElement> => screen.findByRole('region', {name: 'Which card is on top?'});

export const whichCardIsOnTop = {
  question: async (): Promise<HTMLElement> => within(await section()).getByText(/Which one paints on top, and\s+why\?$/),
  answer: async (): Promise<HTMLElement> => within(await section()).getByText(/^Card two\. Card one forms a stacking context/),
  drawing: async (): Promise<HTMLElement> =>
    within(await section()).getByRole('figure', {name: /^Why card two is on top/, hidden: true}),
  asks: async (): Promise<void> => userEvent.click(within(await section()).getByText('show the answer'))
};
