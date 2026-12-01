import {render, screen, waitFor} from '@testing-library/react';
import {TestApp} from '@__test_support/TestApp';
import {tradeHistoryAnswers, tradeHistoryRefuses} from '@__test_support/server';
import {demosAt} from '@pages/Demos/__test_support';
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
    expect(await stillTable.found()).toHaveAttribute('aria-busy', 'false');
  });

  test('says the market didn’t answer when it refuses the recent past', async () => {
    tradeHistoryRefuses();
    render(<TestApp at={theLivePart}/>);

    expect(await screen.findByText(refusal)).toBeVisible();
  });

  test('says nothing of the market when it answers', async () => {
    tradeHistoryAnswers(recentTradesNewestFirst);
    render(<TestApp at={theLivePart}/>);
    await waitFor(async () => expect(await stillTable.found()).toHaveAttribute('aria-busy', 'false'));

    expect(screen.queryByText(refusal)).not.toBeInTheDocument();
  });

  test('links to the charts part that opens the socket', async () => {
    render(<TestApp at={theLivePart}/>);

    expect(await screen.findByRole('link', {name: 'Charts part 2'})).toHaveAttribute('href', '/demos/charts/price/?world=react');
  });
});
