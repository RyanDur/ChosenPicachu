import {screen, within} from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import {not} from '@ryandur/sand';
import {heldClock} from '@__test_support/heldClock';
import {paragraphOpening, paragraphReading} from '@__test_support/paragraph';
import {listings} from '@pages/Demos/Recipe/__test_support';
import {connectionChoice} from './connection-choice';

const theExhibit = (): Promise<HTMLElement> => screen.findByRole('region', {name: 'The chart, drawn by the feed'});

const theScript = (exhibit: HTMLElement): HTMLElement =>
  within(exhibit).getByRole('figure', {name: 'Script · what it means, and when it runs'});

const thePart = (): Promise<HTMLElement> =>
  screen.findByRole('region', {name: 'Group trades into buckets, and let the script set the numbers'});

export const groupTradesIntoBuckets = {
  place: async (): Promise<HTMLElement> => within(await thePart()).getByText(/^Charts · part /),
  says: async (sentence: string): Promise<HTMLElement> => within(await thePart()).getByText(sentence),
  reads: async (paragraph: string): Promise<HTMLElement> => {
    await thePart();
    return paragraphReading(paragraph);
  },
  opensWith: async (opening: RegExp): Promise<HTMLElement> => {
    await thePart();
    return paragraphOpening(opening);
  },
  result: async (): Promise<HTMLElement> => within(await theExhibit()).getByText(/^\d+ trades? so far, in /),
  liveRegionsCounting: async (): Promise<HTMLElement[]> => within(await theExhibit()).queryAllByRole('status')
    .filter(region => /trades? so far/.test(region.textContent ?? '')),
  whatTheFeedKept: async (): Promise<HTMLElement> =>
    within(await thePart()).getByRole('status', {name: 'what the feed kept'}),
  choose: async (pill: 'open' | 'closed'): Promise<void> =>
    userEvent.click(within(await theExhibit()).getByRole('radio', {name: pill})),
  bringTheNextMessage: async (times = 1): Promise<void> =>
    connectionChoice.bringTheNextMessage(await theExhibit(), times),
  wait: (milliseconds: number): Promise<void> => heldClock.moves(milliseconds),
  follow: async (link: string): Promise<void> => {
    const exhibit = await theExhibit();
    const inTheScript = within(theScript(exhibit)).queryAllByRole('link', {name: link});
    const told = within(exhibit).getAllByRole('link', {name: link}).filter(found => not(inTheScript.includes(found)));
    return userEvent.click(told[0]);
  },
  followInTheScript: async (link: string): Promise<void> =>
    userEvent.click(within(theScript(await theExhibit())).getByRole('link', {name: link})),
  drawingNamed: async (name: string): Promise<HTMLElement> => within(await theExhibit()).getByRole('figure', {name}),
  workingCode: async (): Promise<(string | null)[][]> => listings.workingCode(await theExhibit()),
  drawingSays: async (words: string | RegExp): Promise<HTMLElement> =>
    within(within(await theExhibit()).getByRole('figure', {name: /^The drawing · /})).getByText(words)
};
