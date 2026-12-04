import {screen, within} from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import {heldClock} from '@__test_support/heldClock';

const theExhibit = (): Promise<HTMLElement> => screen.findByRole('region', {name: 'The messages, as they arrive'});

const thePart = (): Promise<HTMLElement> => screen.findByRole('region', {name: 'Open a socket'});

const theFeed = async (): Promise<HTMLElement> =>
  within(await theExhibit()).getByRole('list', {name: 'A made-up feed · the newest message is at the top'});

const messagesIn = async (): Promise<HTMLElement[]> => within(await theFeed()).queryAllByRole('listitem');

export const openASocket = {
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
    const region = await openASocket.announced();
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
  bringTheNextMessage: async (times = 1): Promise<void> => {
    const bring = within(await theExhibit()).getByRole('button', {name: 'bring the next message'});
    await [...Array(times).keys()].reduce(async (sent: Promise<void>) => {
      await sent;
      await userEvent.click(bring);
    }, Promise.resolve());
  },
  choose: async (connection: 'open' | 'closed'): Promise<void> =>
    userEvent.click(within(await theExhibit()).getByRole('radio', {name: connection})),
  connection: async (connection: 'open' | 'closed'): Promise<HTMLElement> =>
    within(await theExhibit()).getByRole('radio', {name: connection}),
  wait: (milliseconds: number): Promise<void> => heldClock.moves(milliseconds),
  follow: async (link: string): Promise<void> =>
    userEvent.click(within(await theExhibit()).getByRole('link', {name: link})),
  workingCode: theExhibit
};
