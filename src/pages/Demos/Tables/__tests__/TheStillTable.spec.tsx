import {render, screen, waitFor} from '@testing-library/react';
import {TestApp} from '@__test_support/TestApp';
import {tradeHistoryAnswers, tradeHistoryKeepsQuiet, tradeHistoryRefuses, tradeHistoryUnreachable} from '@__test_support/server';
import {demosAt} from '@pages/Demos/__test_support';
import {recentTradesNewestFirst} from '@pages/Demos/__test_support/history';
import {stillTable} from '../Builds/__test_support/still-table';

const theStillTablesPage = demosAt('tables/the-still-table', '?demos-world=react');
const refusal = 'The market didn’t answer. Reload to try again.';

describe('the still table on its part', () => {
  test('shows a dash for every number, and says it is busy, until the market answers', async () => {
    tradeHistoryKeepsQuiet();
    render(<TestApp at={theStillTablesPage}/>);

    const table = await stillTable.found();

    expect(table).toHaveAttribute('aria-busy', 'true');
    expect(stillTable.numberAt('this hour', 'trades')).toBe('—');
  });

  test('fills its numbers from the market’s recent trades', async () => {
    tradeHistoryAnswers(recentTradesNewestFirst);
    render(<TestApp at={theStillTablesPage}/>);

    await waitFor(() => expect(stillTable.numberAt('this hour', 'trades')).toBe('4'));
    expect(stillTable.numbersOf('this hour')).toEqual(['4', '3', '1', '0.41', '$50,001.93', '+$3.00']);
    expect(await stillTable.found()).toHaveAttribute('aria-busy', 'false');
  });

  test('says under the table that the market didn’t answer when it refuses', async () => {
    tradeHistoryRefuses();
    render(<TestApp at={theStillTablesPage}/>);

    expect(await screen.findByText(refusal)).toBeVisible();
    expect(stillTable.numberAt('this hour', 'trades')).toBe('—');
  });

  test('says under the table that the market didn’t answer when it can’t be reached', async () => {
    tradeHistoryUnreachable();
    render(<TestApp at={theStillTablesPage}/>);

    expect(await screen.findByText(refusal)).toBeVisible();
  });
});
