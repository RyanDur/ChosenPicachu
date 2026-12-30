import {screen, within} from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import {heldClock} from '@__test_support/heldClock';
import {paragraphs} from '@__test_support/paragraphs';
import {listings} from '@pages/Demos/tutorial/__test_support';
import {listingHeadings} from '@pages/Demos/tutorial/AnnotatedListing';
import {connectionChoice} from '../../tradeSocketPart/__test_support/connectionChoice';
import {labeledLines} from '@pages/Demos/__test_support';

const exhibitRegion = (): Promise<HTMLElement> => screen.findByRole('region', {name: 'The chart, drawn by the feed'});

const script = (exhibit: HTMLElement): HTMLElement =>
  within(exhibit).getByRole('figure', {name: listingHeadings.script});

const part = (): Promise<HTMLElement> =>
  screen.findByRole('region', {name: 'Group trades into buckets, and let the script set the numbers'});

export const tradeBucketsPart = {
  place: async (): Promise<HTMLElement> => within(await part()).getByText(/^Charts · part /),
  says: async (sentence: string): Promise<HTMLElement> => within(await part()).getByText(sentence),
  reads: async (paragraph: string): Promise<HTMLElement> => {
    await part();
    return paragraphs.reading(paragraph);
  },
  result: async (): Promise<HTMLElement> => within(await exhibitRegion()).getByText(/^\d+ trades? so far, in /),
  liveRegionsCounting: async (): Promise<HTMLElement[]> => within(await exhibitRegion()).queryAllByRole('status')
    .filter(region => /trades? so far/.test(region.textContent ?? '')),
  feedAnnouncement: async (): Promise<HTMLElement> =>
    within(await part()).getByRole('status', {name: 'what the feed kept'}),
  cssLine: async (): Promise<HTMLElement> => within(await exhibitRegion()).getByRole('status', {name: 'The CSS:'}),
  inThisDrawing: async (): Promise<HTMLElement> => labeledLines.shown(await exhibitRegion(), 'In this drawing:'),
  choose: async (pill: 'open' | 'closed'): Promise<void> =>
    userEvent.click(within(await exhibitRegion()).getByRole('radio', {name: pill})),
  bringTheNextMessage: async (times = 1): Promise<void> =>
    connectionChoice.bringTheNextMessage(await exhibitRegion(), times),
  wait: (milliseconds: number): Promise<void> => heldClock.moves(milliseconds),
  follow: async (link: string): Promise<void> =>
    userEvent.click(within(await exhibitRegion()).getByRole('link', {name: link})),
  followInTheScript: async (link: string): Promise<void> =>
    userEvent.click(within(script(await exhibitRegion())).getByRole('link', {name: link})),
  drawingNamed: async (name: string): Promise<HTMLElement> => within(await exhibitRegion()).getByRole('figure', {name}),
  workingCode: async (): Promise<(string | null)[][]> => listings.workingCode(await exhibitRegion()),
  drawingSays: async (words: string | RegExp): Promise<HTMLElement> =>
    within(within(await exhibitRegion()).getByRole('figure', {name: /^The drawing · /})).getByText(words)
};
