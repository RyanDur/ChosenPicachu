import {screen, within} from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import {heldClock} from '@__test_support/heldClock';
import {listings} from '@pages/Demos/tutorial/__test_support';
import {listingHeadings} from '@pages/Demos/tutorial/AnnotatedListing';
import {connectionChoice} from '../../tradeSocketPart/__test_support/connectionChoice';
import {labeledLines} from '@pages/Demos/__test_support';

const theExhibit = (): Promise<HTMLElement> => screen.findByRole('region', {name: 'The past, then the live trades'});

type RequestPill = 'with AsyncResult' | 'with TypeScript alone';

const thePart = (): Promise<HTMLElement> => screen.findByRole('region', {name: 'Join the past to the present'});

const thePeriodListing = (): Promise<HTMLElement> =>
  screen.findByRole('region', {name: 'Each period asks for its own candle size'});

export const tradeHistoryPart = {
  place: async (): Promise<HTMLElement> => within(await thePart()).getByText(/^Charts · part /),
  minutes: async (): Promise<string[]> => within(within(await theExhibit())
    .getByRole('list', {name: 'One box for each minute · light is fetched, dark is live, dashed is fetched and dropped by the join'})).getAllByRole('listitem')
    .map(minute => (minute.textContent ?? '').replace(/\s+/g, ' ').trim()),
  announced: async (): Promise<HTMLElement> =>
    within(await theExhibit()).getByRole('status', {name: 'what the drawing shows'}),
  result: async (): Promise<HTMLElement> => within(await theExhibit()).getByText(
    /^(\d+ fetched candles?, then|\d+ live candles\.|The fetched candles have all left)/,
    {ignore: 'output, script, style'}
  ),
  whatTheFeedKept: async (): Promise<HTMLElement> =>
    within(await thePart()).getByRole('status', {name: 'what the feed kept'}),
  says: async (sentence: string): Promise<HTMLElement> => within(await thePart()).getByText(sentence),
  inThisDrawing: async (): Promise<HTMLElement> => labeledLines.shown(await theExhibit(), 'In this drawing:'),
  statuses: async (): Promise<HTMLElement[]> => within(await theExhibit()).getAllByRole('status'),
  follow: async (link: string): Promise<void> =>
    userEvent.click(within(await theExhibit()).getByRole('link', {name: link})),
  choose: async (pill: 'not fetched yet' | 'fetched' | 'open' | 'closed'): Promise<void> =>
    userEvent.click(within(await theExhibit()).getByRole('radio', {name: pill})),
  chooseRequest: async (written: RequestPill): Promise<void> =>
    userEvent.click(within(await theExhibit()).getByRole('radio', {name: written})),
  request: async (written: RequestPill): Promise<HTMLElement> =>
    within(await theExhibit()).getByRole('radio', {name: written}),
  wayRow: async (way: 'With AsyncResult' | 'With TypeScript alone'): Promise<HTMLElement> =>
    within(await theExhibit()).getByRole('row', {name: new RegExp(`^${way} `)}),
  bringTheNextMessage: async (times = 1): Promise<void> =>
    connectionChoice.bringTheNextMessage(await theExhibit(), times),
  wait: (milliseconds: number): Promise<void> => heldClock.moves(milliseconds),
  workingCode: async (): Promise<(string | null)[][]> => listings.workingCode(await theExhibit()),
  periodListing: thePeriodListing,
  periodListingSteps: async (): Promise<string[][]> =>
    listings.steps(listings.headed(await thePeriodListing(), listingHeadings.script))
};
