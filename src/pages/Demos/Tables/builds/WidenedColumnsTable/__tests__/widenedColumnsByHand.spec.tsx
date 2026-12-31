import {FC} from 'react';
import {render, waitFor} from '@testing-library/react';
import {TestApp} from '@__test_support/TestApp';
import {blurFocusOnMoves} from '@__test_support/blurFocusOnMoves';
import {standInTradeHistory} from '@__test_support/standInTradeHistory';
import {Column} from '@components/DragSortableTable';
import {SortableTableProvider, useArrangedTable} from '@components/DragSortableTable/sortableTable';
import {standInFeed, Feed, feedFrames} from '@components/market/__test_support';
import {tabKey} from '@__test_support/tabKey';
import {LiveMarket} from '@pages/Demos/LiveMarket';
import {aggregations} from '@pages/Demos/Tables/__test_support';
import {widenedColumnsTable} from '../__test_support/widenedColumnsTable';
import {WidenedColumnsTable} from '..';

const lookbacks = ['this minute', 'last 5 minutes', 'last 15 minutes', 'this hour', 'session'];

const now = 1700000000000;
const minutes = 60000;

const startingTrades = [
  feedFrames.tradeWith({id: 1, price: '100', at: now - 30 * minutes}),
  feedFrames.tradeWith({id: 2, price: '500', at: now - 10 * minutes}),
  feedFrames.tradeWith({id: 3, price: '200', at: now - 3 * minutes}),
  feedFrames.tradeWith({id: 4, price: '300', at: now})
];

const linkedShares = '/?demos-shares=lookback:30.4,trades:10.1,buys:10.1,sells:10.1,volume:13,vwap:8,change:18.3';

const seat = async (at = '/'): Promise<void> => {
  standInTradeHistory.keepsQuiet();
  render(<TestApp at={at}><LiveMarket><WidenedColumnsTable/></LiveMarket></TestApp>);
  await aggregations.arrived();
};

const tradesInThisMinute = async (count: string): Promise<void> =>
  waitFor(() => expect(aggregations.tradesIn('this minute')).toBe(count));

const seatTraded = async (): Promise<Feed> => {
  const feed = await standInFeed.listens();
  render(<TestApp at="/" feed={feed}><LiveMarket><WidenedColumnsTable/></LiveMarket></TestApp>);
  await standInFeed.waitsForSubscriber(feed);
  await aggregations.arrived();
  standInFeed.broadcast(feed, startingTrades);
  await tradesInThisMinute('1');
  return feed;
};

const broadcastsCheapTrade = async (feed: Feed): Promise<void> => {
  standInFeed.broadcast(feed, [feedFrames.tradeWith({id: 5, price: '10', at: now + 1000})]);
  await tradesInThisMinute('2');
};

describe('a header the table does not know', () => {
  test('stands on its own and wears its own name', () => {
    const Page: FC = () =>
      <SortableTableProvider value={useArrangedTable([{name: 'lookback', data: {label: 'lookback'}}], [])}>
        <table>
          <thead><tr><Column column="ghost"/></tr></thead>
        </table>
      </SortableTableProvider>;
    render(<Page/>);

    expect(widenedColumnsTable.header('ghost')).toBeVisible();
  });
});

describe('columns by hand', () => {
  test('a keyboard walk says the move', async () => {
    await seat();

    widenedColumnsTable.focusHeader('trades');
    await widenedColumnsTable.press('{ArrowRight}');

    expect(widenedColumnsTable.headerNames()).toEqual(['lookback', 'buys', 'trades', 'sells', 'volume', 'vwap', 'change']);
    expect(widenedColumnsTable.announced()).toEqual(['trades moved to column 3 of 7']);
  });

  test('a new press empties the last move’s report', async () => {
    await seat();
    widenedColumnsTable.focusHeader('trades');
    await widenedColumnsTable.press('{ArrowRight}');
    expect(widenedColumnsTable.announced()).toEqual(['trades moved to column 3 of 7']);

    await widenedColumnsTable.pressHeader('buys');

    expect(widenedColumnsTable.announced()).toEqual([]);
  });

  test('a key that is no arrow leaves the columns where they stand', async () => {
    await seat();

    widenedColumnsTable.focusHeader('trades');
    await widenedColumnsTable.press('{Enter}');

    expect(widenedColumnsTable.headerNames()).toEqual(['lookback', 'trades', 'buys', 'sells', 'volume', 'vwap', 'change']);
  });

  test('every header reads its column’s name and nothing more', async () => {
    await seat();

    expect(widenedColumnsTable.headersNotReadingTheirName()).toEqual([]);
  });

  test('a menu appears only where the column asks for one', async () => {
    await seat();

    expect(widenedColumnsTable.sortToggle('lookback')).not.toBeInTheDocument();
    expect(widenedColumnsTable.sortToggleIn('trades')).toBeVisible();
  });

  test('an arrow pressed with Alt on a resize handle is left to the browser: no column moves or widens', async () => {
    await seat(linkedShares);
    await aggregations.sharesArrived();
    await tabKey.to(widenedColumnsTable.resizeHandleIn('trades'));
    const named = widenedColumnsTable.resizeHandleIn('trades').getAttribute('aria-label');

    await widenedColumnsTable.press('{Alt>}{ArrowRight}{/Alt}');

    expect(widenedColumnsTable.headerNames()).toEqual(['lookback', 'trades', 'buys', 'sells', 'volume', 'vwap', 'change']);
    expect(widenedColumnsTable.resizeHandleIn('trades')).toHaveAccessibleName(String(named));
  });
});

describe('rows by hand', () => {
  test('every control says its tab stop outright, so a browser that tabs only to fields still reaches it', async () => {
    await seat();

    expect(widenedColumnsTable.grip('this minute')).toHaveAttribute('tabindex', '0');
    expect(widenedColumnsTable.sortToggleIn('trades')).toHaveAttribute('tabindex', '0');
    expect(widenedColumnsTable.resizeHandleIn('trades')).toHaveAttribute('tabindex', '0');
    expect(await widenedColumnsTable.openedMenuChoice('trades', 'ascending')).toHaveAttribute('tabindex', '0');
  });

  test('the keyboard walks a row down and back up', async () => {
    await seat();

    widenedColumnsTable.focusRow('this minute');
    await widenedColumnsTable.press('{ArrowDown}');
    expect(widenedColumnsTable.lookbackNames()).toEqual(['last 5 minutes', 'this minute', 'last 15 minutes', 'this hour', 'session']);
    await widenedColumnsTable.press('{ArrowUp}');
    expect(widenedColumnsTable.lookbackNames()).toEqual(lookbacks);
  });

  test('an arrow pressed with Alt on a row is left to the browser: the row keeps its seat', async () => {
    await seat();
    widenedColumnsTable.focusRow('this minute');

    await widenedColumnsTable.press('{Alt>}{ArrowDown}{/Alt}');

    expect(widenedColumnsTable.lookbackNames()).toEqual(lookbacks);
  });

  test('the top row cannot walk off the table', async () => {
    await seat();

    widenedColumnsTable.focusRow('this minute');
    await widenedColumnsTable.press('{ArrowUp}');

    expect(widenedColumnsTable.lookbackNames()).toEqual(lookbacks);
  });

  test('a keyboard nudge says the move', async () => {
    await seat();

    widenedColumnsTable.focusRow('this minute');
    await widenedColumnsTable.press('{ArrowDown}');

    expect(widenedColumnsTable.announced()).toEqual(['this minute moved to 2 of 5']);
  });
});

describe('sort criteria menus', () => {
  test('a direction chosen from the column menu sorts the rows', async () => {
    await seatTraded();

    await widenedColumnsTable.choose('vwap', 'descending');

    expect(widenedColumnsTable.lookbackNames()).toEqual(['last 15 minutes', 'this minute', 'this hour', 'session', 'last 5 minutes']);
    expect(widenedColumnsTable.header('vwap')).toHaveAttribute('aria-sort', 'descending');
  });

  test('the sort keeps sorting as the values change', async () => {
    const feed = await seatTraded();

    await widenedColumnsTable.choose('vwap', 'ascending');
    expect(widenedColumnsTable.lookbackNames()).toEqual(['last 5 minutes', 'this hour', 'session', 'this minute', 'last 15 minutes']);

    await broadcastsCheapTrade(feed);
    expect(widenedColumnsTable.lookbackNames()).toEqual(['this minute', 'last 5 minutes', 'this hour', 'session', 'last 15 minutes']);
  });

  test('an arrow at the edge of a sorted table keeps the sort and adds no report', async () => {
    await seatTraded();
    await widenedColumnsTable.choose('vwap', 'descending');

    widenedColumnsTable.focusRow('last 15 minutes');
    await widenedColumnsTable.press('{ArrowUp}');

    expect(widenedColumnsTable.header('vwap')).toHaveAttribute('aria-sort', 'descending');
    expect(widenedColumnsTable.lookbackNames()).toEqual(['last 15 minutes', 'this minute', 'this hour', 'session', 'last 5 minutes']);
    expect(widenedColumnsTable.announced()).toEqual(['vwap sorted descending']);
  });

  test('choosing a sort says it', async () => {
    await seat();

    await widenedColumnsTable.choose('trades', 'descending');
    expect(widenedColumnsTable.announced()).toEqual(['trades sorted descending']);

    await widenedColumnsTable.choose('trades', 'reset');
    expect(widenedColumnsTable.announced()).toEqual(['trades sort reset']);
  });

  test('a sort on a second column replaces what the page said about the first', async () => {
    await seat();

    await widenedColumnsTable.choose('trades', 'descending');
    await widenedColumnsTable.choose('buys', 'ascending');

    expect(widenedColumnsTable.announced()).toEqual(['buys sorted ascending']);
  });

  test('a table speaks through one move report', async () => {
    await seat();

    expect(widenedColumnsTable.moveReports()).toHaveLength(1);
  });

  test('reset returns the rows to the order before the sort', async () => {
    await seatTraded();

    await widenedColumnsTable.choose('vwap', 'descending');
    expect(widenedColumnsTable.header('vwap')).toHaveAttribute('aria-sort', 'descending');
    await widenedColumnsTable.choose('vwap', 'reset');

    expect(widenedColumnsTable.lookbackNames()).toEqual(lookbacks);
    expect(widenedColumnsTable.header('vwap')).not.toHaveAttribute('aria-sort');
  });

  test('reset returns a row moved before the sort to the seat it held before the sort', async () => {
    await seatTraded();
    widenedColumnsTable.focusRow('this minute');
    await widenedColumnsTable.press('{ArrowDown}');
    const namesBeforeSort = widenedColumnsTable.lookbackNames();

    await widenedColumnsTable.choose('vwap', 'descending');
    expect(widenedColumnsTable.lookbackNames()).not.toEqual(namesBeforeSort);
    await widenedColumnsTable.choose('vwap', 'reset');

    expect(namesBeforeSort).not.toEqual(lookbacks);
    expect(widenedColumnsTable.lookbackNames()).toEqual(namesBeforeSort);
  });

  test('a hand on a row ends the sort and keeps the standing order', async () => {
    await seatTraded();

    await widenedColumnsTable.choose('vwap', 'descending');
    expect(widenedColumnsTable.lookbackNames()).toEqual(['last 15 minutes', 'this minute', 'this hour', 'session', 'last 5 minutes']);

    widenedColumnsTable.focusRow('this hour');
    await widenedColumnsTable.press('{ArrowUp}');

    expect(widenedColumnsTable.lookbackNames()).toEqual(['last 15 minutes', 'this hour', 'this minute', 'session', 'last 5 minutes']);
    expect(widenedColumnsTable.header('vwap')).not.toHaveAttribute('aria-sort');
  });

  test('the ended sort does not return when the values change', async () => {
    const feed = await seatTraded();
    await widenedColumnsTable.choose('vwap', 'descending');
    widenedColumnsTable.focusRow('this hour');
    await widenedColumnsTable.press('{ArrowUp}');

    await broadcastsCheapTrade(feed);

    expect(widenedColumnsTable.lookbackNames()).toEqual(['last 15 minutes', 'this hour', 'this minute', 'session', 'last 5 minutes']);
  });
});

describe('animated moves', () => {
  test('a column walks the whole way right and back left, keypress after keypress, with no animation ending between, keeping the focus the moves take', async () => {
    blurFocusOnMoves();
    await seat();

    widenedColumnsTable.focusHeader('trades');
    await widenedColumnsTable.press('{ArrowRight}');
    await widenedColumnsTable.press('{ArrowRight}');
    await widenedColumnsTable.press('{ArrowRight}');
    await widenedColumnsTable.press('{ArrowRight}');
    expect(widenedColumnsTable.headerNames()).toEqual(['lookback', 'buys', 'sells', 'volume', 'vwap', 'trades', 'change']);
    await widenedColumnsTable.press('{ArrowRight}');
    expect(widenedColumnsTable.headerNames()).toEqual(['lookback', 'buys', 'sells', 'volume', 'vwap', 'trades', 'change']);

    await widenedColumnsTable.press('{ArrowLeft}');
    expect(widenedColumnsTable.headerNames()).toEqual(['lookback', 'buys', 'sells', 'volume', 'trades', 'vwap', 'change']);
    await widenedColumnsTable.press('{ArrowLeft}');
    await widenedColumnsTable.press('{ArrowLeft}');
    await widenedColumnsTable.press('{ArrowLeft}');
    expect(widenedColumnsTable.headerNames()).toEqual(['lookback', 'trades', 'buys', 'sells', 'volume', 'vwap', 'change']);
    await widenedColumnsTable.press('{ArrowLeft}');
    expect(widenedColumnsTable.headerNames()).toEqual(['lookback', 'trades', 'buys', 'sells', 'volume', 'vwap', 'change']);
    expect(widenedColumnsTable.header('trades')).toHaveFocus();
  });

  test('a row walks to the bottom and back to the top, keypress after keypress, with no animation ending between, keeping the focus the moves take', async () => {
    blurFocusOnMoves();
    await seat();

    widenedColumnsTable.focusRow('this minute');
    await widenedColumnsTable.press('{ArrowDown}');
    await widenedColumnsTable.press('{ArrowDown}');
    await widenedColumnsTable.press('{ArrowDown}');
    await widenedColumnsTable.press('{ArrowDown}');
    expect(widenedColumnsTable.lookbackNames()).toEqual(['last 5 minutes', 'last 15 minutes', 'this hour', 'session', 'this minute']);
    await widenedColumnsTable.press('{ArrowDown}');
    expect(widenedColumnsTable.lookbackNames()).toEqual(['last 5 minutes', 'last 15 minutes', 'this hour', 'session', 'this minute']);

    await widenedColumnsTable.press('{ArrowUp}');
    expect(widenedColumnsTable.lookbackNames()).toEqual(['last 5 minutes', 'last 15 minutes', 'this hour', 'this minute', 'session']);
    await widenedColumnsTable.press('{ArrowUp}');
    await widenedColumnsTable.press('{ArrowUp}');
    await widenedColumnsTable.press('{ArrowUp}');
    expect(widenedColumnsTable.lookbackNames()).toEqual(lookbacks);
    await widenedColumnsTable.press('{ArrowUp}');
    expect(widenedColumnsTable.lookbackNames()).toEqual(lookbacks);
    expect(widenedColumnsTable.grip('this minute')).toHaveFocus();
  });
});

describe('a press of the mouse', () => {
  test('on a column keeps the focus there once it is let go, and an arrow moves the column next', async () => {
    await seat();
    const mouseButton = aggregations.mouseButtonOn('trades');

    await mouseButton.press();
    await mouseButton.letGo();
    expect(widenedColumnsTable.header('trades')).toHaveFocus();
    await widenedColumnsTable.press('{ArrowRight}');

    expect(widenedColumnsTable.headerNames()).toEqual(['lookback', 'buys', 'trades', 'sells', 'volume', 'vwap', 'change']);
  });

  test('on a row’s grip keeps the focus there once it is let go, and an arrow moves the row next', async () => {
    await seat();
    const mouseButton = aggregations.mouseButtonOnGrip(1);

    await mouseButton.press();
    await mouseButton.letGo();
    expect(widenedColumnsTable.grip('this minute')).toHaveFocus();
    await widenedColumnsTable.press('{ArrowDown}');

    expect(widenedColumnsTable.lookbackNames()).toEqual(['last 5 minutes', 'this minute', 'last 15 minutes', 'this hour', 'session']);
  });

  test('on a column’s sort button picks up no column, so the last move’s report stands', async () => {
    const feed = await seatTraded();
    widenedColumnsTable.focusHeader('trades');
    await widenedColumnsTable.press('{ArrowRight}');

    await widenedColumnsTable.pressSortToggle('buys');

    await broadcastsCheapTrade(feed);
    expect(widenedColumnsTable.announced()).toEqual(['trades moved to column 3 of 7']);
  });

  test('on a choice in the sort menu picks up no column, so the last move’s report stands', async () => {
    const feed = await seatTraded();
    widenedColumnsTable.focusHeader('trades');
    await widenedColumnsTable.press('{ArrowRight}');

    await widenedColumnsTable.pressSortChoice('buys', 'descending');

    await broadcastsCheapTrade(feed);
    expect(widenedColumnsTable.announced()).toEqual(['trades moved to column 3 of 7']);
  });

  test('on the first or the last column picks up no column, so the last move’s report stands', async () => {
    const feed = await seatTraded();
    widenedColumnsTable.focusHeader('trades');
    await widenedColumnsTable.press('{ArrowRight}');

    await widenedColumnsTable.pressHeader('lookback');
    await widenedColumnsTable.pressHeader('change');

    await broadcastsCheapTrade(feed);
    expect(widenedColumnsTable.announced()).toEqual(['trades moved to column 3 of 7']);
  });
});
