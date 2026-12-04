import {screen, within} from '@testing-library/react';
import userEvent from '@testing-library/user-event';

const theExhibit = (): Promise<HTMLElement> => screen.findByRole('region', {name: 'The past, then the live trades'});

const thePart = (): Promise<HTMLElement> => screen.findByRole('region', {name: 'Join the past to the present'});

export const joinThePast = {
  place: async (): Promise<HTMLElement> => within(await thePart()).getByText(/^Charts · part /),
  minutes: async (): Promise<string[]> => within(within(await theExhibit())
    .getByRole('list', {name: 'One box for each minute · light is fetched, dark is live, dashed is fetched and dropped by the join'})).getAllByRole('listitem')
    .map(minute => (minute.textContent ?? '').replace(/\s+/g, ' ').trim()),
  result: async (): Promise<HTMLElement> => within(await theExhibit()).getByText(/^(\d+ fetched candles|Only the live)/),
  announced: async (): Promise<HTMLElement> =>
    within(await theExhibit()).getByRole('status', {name: 'what the join kept'}),
  says: async (sentence: string): Promise<HTMLElement> => within(await thePart()).getByText(sentence),
  inThisDrawing: async (): Promise<HTMLElement> =>
    within(await theExhibit()).getByRole('status', {name: 'In this drawing:'}),
  follow: async (link: string): Promise<void> =>
    userEvent.click(within(await theExhibit()).getByRole('link', {name: link})),
  choose: async (past: 'not fetched yet' | 'fetched'): Promise<void> =>
    userEvent.click(within(await theExhibit()).getByRole('radio', {name: past}))
};
