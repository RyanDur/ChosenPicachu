import {TestApp} from '@__test_support/TestApp';
import {demoPage, demosAt} from '@pages/Demos/__test_support';
import {aggregations} from '@pages/Demos/Tables/__test_support';
import {recentTradesNewestFirst} from '@pages/Demos/__test_support/history';
import {render, waitFor} from '@testing-library/react';
import {tradeHistoryAnswers, tradeHistoryUnreachable} from '@__test_support/server';
import {sortableTable} from '@components/DragSortableTable/__test_support';

describe('the lookbacks hydrate from history', () => {
  test('a pull of recent trades fills the lookbacks before the socket speaks', async () => {
    tradeHistoryAnswers(recentTradesNewestFirst);

    render(<TestApp at={demosAt('tables/resize')}/>);

    await aggregations.arrived();
    await waitFor(() => expect(sortableTable.texts(aggregations.row('this minute'))).toEqual(
      ['this minute', '1', '1', '0', '0.01', '$50,004.00', '+$0.00']));
    expect(sortableTable.texts(aggregations.row('this hour'))).toEqual(
      ['this hour', '4', '3', '1', '0.41', '$50,001.93', '+$3.00']);
  });

  test('a history that cannot be reached leaves the lookbacks empty, and the page says so', async () => {
    tradeHistoryUnreachable();

    render(<TestApp at={demosAt('tables/resize')}/>);

    await aggregations.arrived();
    const sessionRow = await aggregations.findRow('session');
    expect(sessionRow).toBeVisible();
    expect(sessionRow).toHaveTextContent('0');
    expect(await demoPage.alertSaying('the trade history could not be reached')).toBeInTheDocument();
  });
});
