import {screen, within} from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import {listings} from '@pages/Demos/tutorial/__test_support';
import {listingHeadings} from '@pages/Demos/tutorial/AnnotatedListing';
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

export const chartDrawingPart = {
  find: thePart,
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
