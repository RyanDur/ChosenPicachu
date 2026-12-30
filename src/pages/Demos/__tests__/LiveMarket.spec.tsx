import {TestApp} from '@__test_support/TestApp';
import {demosPage, demosAt} from '@pages/Demos/__test_support';
import {aggregations} from '@pages/Demos/Tables/__test_support';
import {recentTradesNewestFirst} from '@components/market/__test_support';
import {render, waitFor} from '@testing-library/react';
import {standInTradeHistory} from '@__test_support/standInTradeHistory';
import {dragSortableTable} from '@components/DragSortableTable/__test_support';

describe('the lookbacks hydrate from history', () => {
  test('a pull of recent trades fills the lookbacks before the socket speaks', async () => {
    standInTradeHistory.answers(recentTradesNewestFirst);

    render(<TestApp at={demosAt('tables/resize')}/>);

    await aggregations.arrived();
    await waitFor(() => expect(dragSortableTable.texts(aggregations.row('this minute'))).toEqual(
      ['this minute', '1', '1', '0', '0.01', '$50,004.00', '+$0.00']));
    expect(dragSortableTable.texts(aggregations.row('this hour'))).toEqual(
      ['this hour', '4', '3', '1', '0.41', '$50,001.93', '+$3.00']);
  });

  test('a history that cannot be reached leaves the lookbacks empty, and the page says so', async () => {
    standInTradeHistory.isUnreachable();

    render(<TestApp at={demosAt('tables/resize')}/>);

    await aggregations.arrived();
    const sessionRow = await aggregations.findRow('session');
    expect(sessionRow).toBeVisible();
    expect(sessionRow).toHaveTextContent('0');
    expect(await demosPage.alertSaying('the trade history could not be reached')).toBeInTheDocument();
  });
});
