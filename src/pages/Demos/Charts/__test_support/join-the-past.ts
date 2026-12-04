import {screen, within} from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import {heldClock} from '@__test_support/heldClock';

const theExhibit = (): Promise<HTMLElement> => screen.findByRole('region', {name: 'The past, then the live trades'});

const thePart = (): Promise<HTMLElement> => screen.findByRole('region', {name: 'Join the past to the present'});

export const joinThePast = {
  place: async (): Promise<HTMLElement> => within(await thePart()).getByText(/^Charts · part /),
  minutes: async (): Promise<string[]> => within(within(await theExhibit())
    .getByRole('list', {name: 'One box for each minute · light is fetched, dark is live, dashed is fetched and dropped by the join'})).getAllByRole('listitem')
    .map(minute => (minute.textContent ?? '').replace(/\s+/g, ' ').trim()),
  announced: async (): Promise<HTMLElement> =>
    within(await theExhibit()).getByRole('status', {name: 'what the drawing shows'}),
  whatTheFeedKept: async (): Promise<HTMLElement> =>
    within(await thePart()).getByRole('status', {name: 'what the feed kept'}),
  says: async (sentence: string): Promise<HTMLElement> => within(await thePart()).getByText(sentence),
  inThisDrawing: async (): Promise<HTMLElement> =>
    within(await theExhibit()).getByRole('status', {name: 'In this drawing:'}),
  follow: async (link: string): Promise<void> =>
    userEvent.click(within(await theExhibit()).getByRole('link', {name: link})),
  choose: async (pill: 'not fetched yet' | 'fetched' | 'open' | 'closed'): Promise<void> =>
    userEvent.click(within(await theExhibit()).getByRole('radio', {name: pill})),
  bringTheNextMessage: async (times = 1): Promise<void> => {
    const bring = within(await theExhibit()).getByRole('button', {name: 'bring the next message'});
    await [...Array(times).keys()].reduce(async (brought: Promise<void>) => {
      await brought;
      await userEvent.click(bring);
    }, Promise.resolve());
  },
  wait: (milliseconds: number): Promise<void> => heldClock.moves(milliseconds)
};
