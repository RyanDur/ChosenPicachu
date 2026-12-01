import {screen, waitFor} from '@testing-library/react';
import {environment} from '@transport';
import {tradeHistoryAnswers, tradeHistoryKeepsQuiet, tradeHistoryRefuses} from '@__test_support/server';
import {recentTradesNewestFirst} from '@pages/Demos/__test_support/history';
import stillHtml from '../StillTable/Vanilla/still-table.html?raw';
import {marketFill} from '../StillTable/Vanilla';
import {stillTable} from '../__test_support/still-table';

const refusal = 'The market didn’t answer. Reload to try again.';

const stand = (exchange = environment): void => {
  document.body.innerHTML = stillHtml;
  marketFill.into(document, exchange);
};

describe('the still frame', () => {
  test('shows a dash for every number, and says it is busy, until the market answers', async () => {
    tradeHistoryKeepsQuiet();
    stand();

    expect(await stillTable.found()).toHaveAttribute('aria-busy', 'true');
    expect(stillTable.numbersOf('this hour')).toEqual(['—', '—', '—', '—', '—', '—']);
  });

  test('fills its numbers from the market’s recent trades', async () => {
    tradeHistoryAnswers(recentTradesNewestFirst);
    stand();

    await waitFor(() => expect(stillTable.numbersOf('this hour')).toEqual(['4', '3', '1', '0.41', '$50,001.93', '+$3.00']));
    expect(await stillTable.found()).toHaveAttribute('aria-busy', 'false');
  });

  test('says under the table that the market didn’t answer when it refuses', async () => {
    tradeHistoryRefuses();
    stand();

    expect(await screen.findByText(refusal)).toBeInTheDocument();
    expect(stillTable.numberAt('this hour', 'trades')).toBe('—');
  });

  test('keeps its dashes and says nothing when no market is configured', () => {
    stand({...environment, tradeHistory: ''});

    expect(stillTable.numberAt('this hour', 'trades')).toBe('—');
    expect(screen.getByRole('table', {name: 'Totals by lookback'})).toHaveAttribute('aria-busy', 'false');
    expect(screen.getByRole('status')).toHaveTextContent('');
  });
});
