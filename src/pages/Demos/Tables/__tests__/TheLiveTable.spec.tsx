import {render, screen, waitFor} from '@testing-library/react';
import {TestApp} from '@__test_support/TestApp';
import {tradeHistoryAnswers, tradeHistoryRefuses} from '@__test_support/server';
import {demosAt, feedIsSubscribed} from '@pages/Demos/__test_support';
import {broadcast, listeningFeed, tradeFrame} from '@pages/Demos/__test_support/feed';
import {recentTradesNewestFirst} from '@pages/Demos/__test_support/history';
import {stillTable} from '../Builds/__test_support/still-table';
import {ticked} from '../__test_support/ticked';

const theLivePart = demosAt('tables/the-live-table-and-the-store', '?world=react');
const refusal = 'The market didn’t answer. Reload to try again.';

describe('the live table on its part', () => {
  test('fills its numbers from the market’s recent trades', async () => {
    tradeHistoryAnswers(recentTradesNewestFirst);
    render(<TestApp at={theLivePart}/>);

    await waitFor(() => expect(stillTable.numbersOf('this hour').map(ticked.numberIn))
      .toEqual(['4', '3', '1', '0.41', '$50,001.93', '+$3.00']));
  });

  test('its numbers change as trades arrive', async () => {
    tradeHistoryAnswers([]);
    const feed = await listeningFeed();
    render(<TestApp at={theLivePart} feed={feed}/>);
    await feedIsSubscribed(feed);
    await waitFor(async () => expect(await stillTable.found()).toHaveAttribute('aria-busy', 'false'));

    broadcast(feed, [tradeFrame(50001, 1700000000000, '0.10', 'bought')]);

    await waitFor(() => expect(ticked.numberIn(stillTable.numberAt('this minute', 'trades'))).toBe('1'));
  });

  test('says under the table that the market didn’t answer when it refuses', async () => {
    tradeHistoryRefuses();
    render(<TestApp at={theLivePart}/>);

    expect(await screen.findByText(refusal)).toBeVisible();
  });

  test('holds no grip, no menu and no handle', async () => {
    tradeHistoryAnswers([]);
    render(<TestApp at={theLivePart}/>);
    await stillTable.found();

    expect(stillTable.controls()).toEqual([]);
  });

  test('links to the charts part that opens the socket', async () => {
    render(<TestApp at={theLivePart}/>);

    expect(await screen.findByRole('link', {name: 'Charts part 2'})).toHaveAttribute('href', '/demos/charts/price/?world=react');
  });
});
