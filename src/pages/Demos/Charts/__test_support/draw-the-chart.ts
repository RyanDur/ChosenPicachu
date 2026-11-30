import {screen, within} from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import {listings} from '@pages/Demos/Recipe/__test_support';

const partName = 'Draw the chart';

const htmlListing = 'HTML · what it means, and when we change it';

const cssListing = 'CSS · what it means, and when we change it';

const thePart = (): Promise<HTMLElement> => screen.findByRole('region', {name: partName});

const theExhibit = (): Promise<HTMLElement> => screen.findByRole('region', {name: 'A line through the closing prices'});

const piecesOf = (listing: HTMLElement): HTMLElement[] =>
  within(within(listing).getByRole('list')).getAllByRole('listitem');

const theNextBucket = async (): Promise<HTMLElement> =>
  within(await theExhibit()).getByRole('button', {name: 'add the next bucket'});

export const drawTheChart = {
  addTheNextBucket: async (): Promise<void> => userEvent.click(await theNextBucket()),
  theNextBucket,
  startAgain: async (): Promise<void> =>
    userEvent.click(within(await theExhibit()).getByRole('button', {name: 'start again'})),
  closingPrices: async (): Promise<HTMLElement> => within(await theExhibit()).getByText(/^closing prices: /),
  highestClose: async (): Promise<HTMLElement> => within(await theExhibit()).getByText(/^highest close: /),
  lowestClose: async (): Promise<HTMLElement> => within(await theExhibit()).getByText(/^lowest close: /),
  result: async (): Promise<HTMLElement> => within(await theExhibit()).getByText(/ closing prices, one line\. /),
  htmlListing: async (): Promise<HTMLElement> => listings.headed(await theExhibit(), htmlListing),
  cssListing: async (): Promise<HTMLElement> => listings.headed(await theExhibit(), cssListing),
  linesUnderEachPiece: (listing: HTMLElement): number[] =>
    piecesOf(listing).map(piece => within(piece).getAllByRole('paragraph').length),
  place: async (): Promise<HTMLElement> => within(await thePart()).getByText(/^Charts · part \d+ of \d+$/),
  opening: async (): Promise<HTMLElement> => within(await thePart()).getByText(/^A few closing prices become /),
  buckets: async (): Promise<HTMLElement> => within(await theExhibit()).getByRole('group'),
  figureNamed: async (name: string): Promise<HTMLElement> => within(await theExhibit()).getByRole('figure', {name}),
  howItStretches: async (): Promise<HTMLElement> => within(await theExhibit()).getByText(/^Nothing on the page /),
  caption: async (): Promise<HTMLElement[]> => within(await theExhibit()).getAllByRole('paragraph')
    .filter(paragraph => paragraph.textContent.startsWith('A line through the closing prices. ')),
  workingCode: async (): Promise<(string | null)[][]> => listings.workingCode(await theExhibit())
};
