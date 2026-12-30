import {screen, within} from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import {listings} from '@pages/Demos/tutorial/__test_support';
import {listingHeadings} from '@pages/Demos/tutorial/AnnotatedListing';
import {labeledLines} from '@pages/Demos/__test_support';
import {chartDrawingPart} from '../../__test_support/chartDrawingPart';

const exhibit = (): Promise<HTMLElement> => screen.findByRole('region', {name: 'One circle, cut with rotations'});

export const drawnPie = {
  exhibit,
  script: async (): Promise<HTMLElement> => labeledLines.shown(await exhibit(), 'Script:'),
  opening: async (): Promise<HTMLElement> =>
    within(await chartDrawingPart.find()).getByText(/^The trader can see who owns the session/),
  drawingCaption: async (): Promise<HTMLElement> => within(await exhibit()).getByText(/^The drawing · /),
  addTheNextBucket: async (): Promise<void> =>
    userEvent.click(within(await exhibit()).getByRole('button', {name: 'add the next bucket'})),
  listed: async (): Promise<HTMLElement> => within(await exhibit()).getByText(/^bought, sold: /),
  bought: async (): Promise<HTMLElement> => within(await exhibit()).getByText(/^\d+% bought, /),
  sold: async (): Promise<HTMLElement> => within(await exhibit()).getByText(/^\d+% sold, /),
  result: async (): Promise<HTMLElement> => within(await exhibit()).getByText(/^Bought is \d+ of the \d+ bitcoin traded/),
  htmlListing: async (): Promise<HTMLElement> => listings.headed(await exhibit(), listingHeadings.markup),
  workingCode: async (): Promise<(string | null)[][]> => listings.workingCode(await exhibit())
};
