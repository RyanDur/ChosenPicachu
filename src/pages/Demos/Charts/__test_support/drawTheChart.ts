import {screen, within} from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import {listings} from '@pages/Demos/Recipe/__test_support';
import {listingHeadings} from '@pages/Demos/Recipe';
import {labeledLines} from '@pages/Demos/__test_support';

const partName = 'Draw the chart';

const thePart = (): Promise<HTMLElement> => screen.findByRole('region', {name: partName});

const theExhibit = (): Promise<HTMLElement> => screen.findByRole('region', {name: 'A line through the closing prices'});

const piecesOf = (listing: HTMLElement): HTMLElement[] =>
  within(within(listing).getByRole('list')).getAllByRole('listitem');

const theNextBucket = async (): Promise<HTMLElement> =>
  within(await theExhibit()).getByRole('button', {name: 'add the next bucket'});

const startAgainButton = async (): Promise<HTMLElement> =>
  within(await theExhibit()).getByRole('button', {name: 'start again'});

const theCandles = (): Promise<HTMLElement> => screen.findByRole('region', {name: 'A candle for each bucket'});

const thePressure = (): Promise<HTMLElement> =>
  screen.findByRole('region', {name: 'Bought above the line, sold below it'});

const thePie = (): Promise<HTMLElement> => screen.findByRole('region', {name: 'One circle, cut with rotations'});

const theChartChooser = (): Promise<HTMLElement> =>
  screen.findByRole('group', {name: 'The chart this tutorial builds'});

export const drawTheChart = {
  addTheNextBucket: async (): Promise<void> => userEvent.click(await theNextBucket()),
  theNextBucket,
  startAgainButton,
  startAgain: async (): Promise<void> => userEvent.click(await startAgainButton()),
  closingPrices: async (): Promise<HTMLElement> => within(await theExhibit()).getByText(/^closing prices: /),
  highestClose: async (): Promise<HTMLElement> => within(await theExhibit()).getByText(/^highest close: /),
  lowestClose: async (): Promise<HTMLElement> => within(await theExhibit()).getByText(/^lowest close: /),
  result: async (): Promise<HTMLElement> => within(await theExhibit()).getByText(/ closing prices, one line\. /),
  htmlListing: async (): Promise<HTMLElement> => listings.headed(await theExhibit(), listingHeadings.markup),
  cssListing: async (): Promise<HTMLElement> => listings.headed(await theExhibit(), listingHeadings.styleSheet),
  linesUnderEachPiece: (listing: HTMLElement): number[] =>
    piecesOf(listing).map(piece => within(piece).getAllByRole('paragraph').length),
  place: async (): Promise<HTMLElement> => within(await thePart()).getByText(/^Charts · part \d+ of \d+$/),
  opening: async (): Promise<HTMLElement> => within(await thePart()).getByText(/^A few closing prices become /),
  buckets: async (): Promise<HTMLElement> => within(await theExhibit()).getByRole('group'),
  figureNamed: async (name: string): Promise<HTMLElement> => within(await theExhibit()).getByRole('figure', {name}),
  howItStretches: async (): Promise<HTMLElement> => within(await theExhibit()).getByText(/^Nothing on the page /),
  script: async (): Promise<HTMLElement> => labeledLines.shown(await theExhibit(), 'Script:'),
  workingCode: async (): Promise<(string | null)[][]> => listings.workingCode(await theExhibit())
};

export const chartChooser = {
  offered: async (): Promise<string[]> =>
    within(await theChartChooser()).getAllByRole('radio').map(choice => choice.closest('label')?.textContent ?? ''),
  chosen: async (): Promise<HTMLElement> => within(await theChartChooser()).getByRole('radio', {checked: true}),
  choose: async (name: string): Promise<void> =>
    userEvent.click(within(await theChartChooser()).getByRole('radio', {name})),
  foundNow: (): HTMLElement | null => screen.queryByRole('group', {name: 'The chart this tutorial builds'}),
  amongTheParts: async (): Promise<HTMLElement | null> =>
    within(await screen.findByRole('navigation', {name: 'Parts'}))
      .queryByRole('group', {name: 'The chart this tutorial builds'})
};

export const drawThePressure = {
  theExhibit: thePressure,
  script: async (): Promise<HTMLElement> => labeledLines.shown(await thePressure(), 'Script:'),
  opening: async (): Promise<HTMLElement> =>
    within(await thePart()).getByText(/^The trader can see who is driving the move/),
  drawingCaption: async (): Promise<HTMLElement> => within(await thePressure()).getByText(/^The drawing · /),
  addTheNextBucket: async (): Promise<void> =>
    userEvent.click(within(await thePressure()).getByRole('button', {name: 'add the next bucket'})),
  startAgain: async (): Promise<void> =>
    userEvent.click(within(await thePressure()).getByRole('button', {name: 'start again'})),
  listed: async (): Promise<HTMLElement> => within(await thePressure()).getByText(/^bought, sold: /),
  aboveTheLine: async (): Promise<HTMLElement> => within(await thePressure()).getByText(/^above the line: /),
  belowTheLine: async (): Promise<HTMLElement> => within(await thePressure()).getByText(/^below the line: /),
  result: async (): Promise<HTMLElement> => within(await thePressure()).getByText(/^The tallest side is \d+ bitcoin, and/),
  htmlListing: async (): Promise<HTMLElement> => listings.headed(await thePressure(), listingHeadings.markup),
  workingCode: async (): Promise<(string | null)[][]> => listings.workingCode(await thePressure())
};

export const drawThePie = {
  theExhibit: thePie,
  script: async (): Promise<HTMLElement> => labeledLines.shown(await thePie(), 'Script:'),
  opening: async (): Promise<HTMLElement> =>
    within(await thePart()).getByText(/^The trader can see who owns the session/),
  drawingCaption: async (): Promise<HTMLElement> => within(await thePie()).getByText(/^The drawing · /),
  addTheNextBucket: async (): Promise<void> =>
    userEvent.click(within(await thePie()).getByRole('button', {name: 'add the next bucket'})),
  listed: async (): Promise<HTMLElement> => within(await thePie()).getByText(/^bought, sold: /),
  bought: async (): Promise<HTMLElement> => within(await thePie()).getByText(/^\d+% bought, /),
  sold: async (): Promise<HTMLElement> => within(await thePie()).getByText(/^\d+% sold, /),
  result: async (): Promise<HTMLElement> => within(await thePie()).getByText(/^Bought is \d+ of the \d+ bitcoin traded/),
  htmlListing: async (): Promise<HTMLElement> => listings.headed(await thePie(), listingHeadings.markup),
  workingCode: async (): Promise<(string | null)[][]> => listings.workingCode(await thePie())
};

export const drawTheCandles = {
  theExhibit: theCandles,
  script: async (): Promise<HTMLElement> => labeledLines.shown(await theCandles(), 'Script:'),
  opening: async (): Promise<HTMLElement> =>
    within(await thePart()).getByText(/^The trader can read the same trades as candles/),
  drawingCaption: async (): Promise<HTMLElement> => within(await theCandles()).getByText(/^The drawing · /),
  addTheNextBucket: async (): Promise<void> =>
    userEvent.click(within(await theCandles()).getByRole('button', {name: 'add the next bucket'})),
  startAgain: async (): Promise<void> =>
    userEvent.click(within(await theCandles()).getByRole('button', {name: 'start again'})),
  listed: async (): Promise<HTMLElement> => within(await theCandles()).getByText(/^open, high, low, close, volume: /),
  highest: async (): Promise<HTMLElement> => within(await theCandles()).getByText(/^highest: /),
  lowest: async (): Promise<HTMLElement> => within(await theCandles()).getByText(/^lowest: /),
  result: async (): Promise<HTMLElement> => within(await theCandles()).getByText(/^\d+ buckets, \d+ candles\./),
  htmlListing: async (): Promise<HTMLElement> => listings.headed(await theCandles(), listingHeadings.markup),
  workingCode: async (): Promise<(string | null)[][]> => listings.workingCode(await theCandles())
};
