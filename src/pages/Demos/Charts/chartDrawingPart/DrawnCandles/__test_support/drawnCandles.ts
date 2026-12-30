import {screen, within} from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import {listings} from '@pages/Demos/tutorial/__test_support';
import {listingHeadings} from '@pages/Demos/tutorial/AnnotatedListing';
import {labeledLines} from '@pages/Demos/__test_support';
import {chartDrawingPart} from '../../__test_support/chartDrawingPart';

const exhibit = (): Promise<HTMLElement> => screen.findByRole('region', {name: 'A candle for each bucket'});

export const drawnCandles = {
  exhibit,
  script: async (): Promise<HTMLElement> => labeledLines.shown(await exhibit(), 'Script:'),
  opening: async (): Promise<HTMLElement> =>
    within(await chartDrawingPart.find()).getByText(/^The trader can read the same trades as candles/),
  drawingCaption: async (): Promise<HTMLElement> => within(await exhibit()).getByText(/^The drawing · /),
  addTheNextBucket: async (): Promise<void> =>
    userEvent.click(within(await exhibit()).getByRole('button', {name: 'add the next bucket'})),
  startAgain: async (): Promise<void> =>
    userEvent.click(within(await exhibit()).getByRole('button', {name: 'start again'})),
  listed: async (): Promise<HTMLElement> => within(await exhibit()).getByText(/^open, high, low, close, volume: /),
  highest: async (): Promise<HTMLElement> => within(await exhibit()).getByText(/^highest: /),
  lowest: async (): Promise<HTMLElement> => within(await exhibit()).getByText(/^lowest: /),
  result: async (): Promise<HTMLElement> => within(await exhibit()).getByText(/^\d+ buckets, \d+ candles\./),
  htmlListing: async (): Promise<HTMLElement> => listings.headed(await exhibit(), listingHeadings.markup),
  workingCode: async (): Promise<(string | null)[][]> => listings.workingCode(await exhibit())
};
