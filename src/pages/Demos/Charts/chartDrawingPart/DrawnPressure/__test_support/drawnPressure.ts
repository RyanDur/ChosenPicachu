import {screen, within} from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import {listings} from '@pages/Demos/tutorial/__test_support';
import {listingHeadings} from '@pages/Demos/tutorial/AnnotatedListing';
import {labeledLines} from '@pages/Demos/__test_support';
import {chartDrawingPart} from '../../__test_support/chartDrawingPart';

const theExhibit = (): Promise<HTMLElement> =>
  screen.findByRole('region', {name: 'Bought above the line, sold below it'});

export const drawnPressure = {
  theExhibit,
  script: async (): Promise<HTMLElement> => labeledLines.shown(await theExhibit(), 'Script:'),
  opening: async (): Promise<HTMLElement> =>
    within(await chartDrawingPart.find()).getByText(/^The trader can see who is driving the move/),
  drawingCaption: async (): Promise<HTMLElement> => within(await theExhibit()).getByText(/^The drawing · /),
  addTheNextBucket: async (): Promise<void> =>
    userEvent.click(within(await theExhibit()).getByRole('button', {name: 'add the next bucket'})),
  startAgain: async (): Promise<void> =>
    userEvent.click(within(await theExhibit()).getByRole('button', {name: 'start again'})),
  listed: async (): Promise<HTMLElement> => within(await theExhibit()).getByText(/^bought, sold: /),
  aboveTheLine: async (): Promise<HTMLElement> => within(await theExhibit()).getByText(/^above the line: /),
  belowTheLine: async (): Promise<HTMLElement> => within(await theExhibit()).getByText(/^below the line: /),
  result: async (): Promise<HTMLElement> => within(await theExhibit()).getByText(/^The tallest side is \d+ bitcoin, and/),
  htmlListing: async (): Promise<HTMLElement> => listings.headed(await theExhibit(), listingHeadings.markup),
  workingCode: async (): Promise<(string | null)[][]> => listings.workingCode(await theExhibit())
};
