import {screen, within} from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import {heldClock} from '@__test_support/heldClock';
import {listings} from '@pages/Demos/tutorial/__test_support';
import {listingHeadings} from '@pages/Demos/tutorial/AnnotatedListing';
import {connectionChoice} from './connectionChoice';
import {labeledLines} from '@pages/Demos/__test_support';

const theExhibit = (): Promise<HTMLElement> => screen.findByRole('region', {name: 'The messages, as they arrive'});

const thePart = (): Promise<HTMLElement> => screen.findByRole('region', {name: 'Open a socket'});

const theHeldTrades = (): Promise<HTMLElement> =>
  screen.findByRole('region', {name: 'Hold the trades, and hand them to the store in batches'});

const theFeed = async (): Promise<HTMLElement> =>
  within(await theExhibit()).getByRole('list', {name: 'A made-up feed · the newest message is at the top'});

const messagesIn = async (): Promise<HTMLElement[]> => within(await theFeed()).queryAllByRole('listitem');

type ConnectionPill = 'open' | 'closed';
type ChecksPill = 'with Maybe' | 'with TypeScript alone';

const radioNamed = async (name: ConnectionPill | ChecksPill): Promise<HTMLElement> =>
  within(await theExhibit()).getByRole('radio', {name});

export const tradeSocketPart = {
  inThisDrawing: async (): Promise<HTMLElement> => labeledLines.shown(await theExhibit(), 'In this drawing:'),
  howManyWeKeep: async (): Promise<HTMLElement> => labeledLines.shown(await theExhibit(), 'How many we keep:'),
  place: async (): Promise<HTMLElement> =>
    within(await thePart()).getByText(/^Charts · part /),
  messages: async (): Promise<string[]> => (await messagesIn()).map(message => message.textContent ?? ''),
  dropped: async (): Promise<string[]> => (await messagesIn())
    .filter(message => (message.textContent ?? '').includes('dropped: '))
    .map(message => message.textContent ?? ''),
  newest: async (): Promise<string> => (await messagesIn())[0]?.textContent ?? '',
  trace: async (): Promise<HTMLElement> => within(await theExhibit()).getByText(/^the newest message: /),
  countsInTheExhibit: async (): Promise<string[]> =>
    (await theExhibit()).textContent?.match(/\d+ messages so far/g) ?? [],
  result: async (): Promise<HTMLElement> =>
    within(await theExhibit()).getByText(/ messages so far: /, {ignore: 'output, script, style'}),
  announced: async (): Promise<HTMLElement> =>
    within(await thePart()).getByRole('status', {name: 'what the feed kept'}),
  heardWhile: async (act: () => Promise<void>): Promise<string[]> => {
    const region = await tradeSocketPart.announced();
    const replaced: string[] = [];
    const listening = new MutationObserver(changes => replaced.push(...changes.flatMap(change =>
      change.type === 'characterData'
        ? [change.oldValue ?? '']
        : [...change.removedNodes].map(node => node.textContent ?? ''))));
    listening.observe(region, {childList: true, characterData: true, characterDataOldValue: true, subtree: true});
    await act();
    listening.disconnect();
    return [...replaced, region.textContent ?? ''];
  },
  nextMessage: async (): Promise<HTMLElement> => connectionChoice.nextMessage(await theExhibit()),
  bringTheNextMessage: async (times = 1): Promise<void> =>
    connectionChoice.bringTheNextMessage(await theExhibit(), times),
  choose: async (connection: ConnectionPill): Promise<void> => userEvent.click(await radioNamed(connection)),
  connection: (connection: ConnectionPill): Promise<HTMLElement> => radioNamed(connection),
  chooseChecks: async (written: ChecksPill): Promise<void> => userEvent.click(await radioNamed(written)),
  checks: (written: ChecksPill): Promise<HTMLElement> => radioNamed(written),
  waysCompared: async (): Promise<HTMLElement> =>
    within(await theExhibit()).getByRole('table', {name: 'The two ways, compared'}),
  wayRow: async (way: 'With Maybe' | 'With TypeScript alone'): Promise<HTMLElement> =>
    within(await theExhibit()).getByRole('row', {name: new RegExp(`^${way} `)}),
  wayHeads: async (): Promise<string[]> => within(await tradeSocketPart.waysCompared()).getAllByRole('columnheader')
    .map(head => head.textContent ?? ''),
  wayTold: async (way: 'With Maybe' | 'With TypeScript alone'): Promise<string[]> => {
    const row = within(await tradeSocketPart.wayRow(way));
    return [row.getByRole('rowheader'), ...row.getAllByRole('cell')].map(cell => cell.textContent ?? '');
  },
  saying: async (words: string): Promise<HTMLElement> => within(await thePart()).getByText(words),
  wait: (milliseconds: number): Promise<void> => heldClock.moves(milliseconds),
  follow: async (link: string): Promise<void> =>
    userEvent.click(within(await theExhibit()).getByRole('link', {name: link})),
  followInHeldTrades: async (link: string): Promise<void> =>
    userEvent.click(within(await theHeldTrades()).getByRole('link', {name: link})),
  heldTrades: theHeldTrades,
  heldTradesSteps: async (): Promise<string[][]> =>
    listings.steps(listings.headed(await theHeldTrades(), listingHeadings.script)),
  workingCode: async (): Promise<(string | null)[][]> => listings.workingCode(await theExhibit())
};
