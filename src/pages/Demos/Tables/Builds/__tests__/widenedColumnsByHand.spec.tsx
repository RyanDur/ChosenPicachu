import {FC} from 'react';
import {render, waitFor} from '@testing-library/react';
import {TestApp} from '@__test_support/TestApp';
import {blurFocusOnMoves} from '@__test_support/focus';
import {tradeHistoryKeepsQuiet} from '@__test_support/server';
import {Column} from '@components/DragSortableTable';
import {DragSortable, useDragSortable} from '@components/DragSortableTable/Context';
import {feedIsSubscribed} from '@pages/Demos/__test_support';
import {broadcast, Feed, listeningFeed, tradeFrameWith} from '@pages/Demos/__test_support/feed';
import {tabbing} from '@__test_support/tabbing';
import {Trading} from '@pages/Demos/Market/Trading';
import {aggregations} from '@pages/Demos/Tables/__test_support';
import {liveTable} from '../__test_support/table';
import {WidenedColumnsTable} from '../WidenedColumnsTable';

const lookbacks = ['this minute', 'last 5 minutes', 'last 15 minutes', 'this hour', 'session'];

const now = 1700000000000;
const minutes = 60000;

const startingTrades = [
  tradeFrameWith({id: 1, price: '100', at: now - 30 * minutes}),
  tradeFrameWith({id: 2, price: '500', at: now - 10 * minutes}),
  tradeFrameWith({id: 3, price: '200', at: now - 3 * minutes}),
  tradeFrameWith({id: 4, price: '300', at: now})
];

const seat = async (): Promise<void> => {
  tradeHistoryKeepsQuiet();
  render(<TestApp at="/"><Trading><WidenedColumnsTable/></Trading></TestApp>);
  await aggregations.arrived();
};

const tradesInThisMinute = async (count: string): Promise<void> =>
  waitFor(() => expect(aggregations.numbersIn('this minute')[liveTable.columnOrder().indexOf('trades')]).toBe(count));

const seatTraded = async (): Promise<Feed> => {
  const feed = await listeningFeed();
  render(<TestApp at="/" feed={feed}><Trading><WidenedColumnsTable/></Trading></TestApp>);
  await feedIsSubscribed(feed);
  await aggregations.arrived();
  broadcast(feed, startingTrades);
  await tradesInThisMinute('1');
  return feed;
};

const aCheapTradeArrives = async (feed: Feed): Promise<void> => {
  broadcast(feed, [tradeFrameWith({id: 5, price: '10', at: now + 1000})]);
  await tradesInThisMinute('2');
};

describe('a header the table does not know', () => {
  test('stands on its own and wears its own name', () => {
    const Page: FC = () =>
      <DragSortable value={useDragSortable([{name: 'lookback', data: {label: 'lookback'}}], [])}>
        <table>
          <thead><tr><Column column="ghost"/></tr></thead>
        </table>
      </DragSortable>;
    render(<Page/>);

    expect(liveTable.header('ghost')).toBeVisible();
  });
});

describe('columns by hand', () => {
  test('a keyboard walk says the move', async () => {
    await seat();

    liveTable.focusColumn('trades');
    await liveTable.press('{ArrowRight}');

    expect(liveTable.columnOrder()).toEqual(['lookback', 'buys', 'trades', 'sells', 'volume', 'vwap', 'change']);
    expect(liveTable.announced()).toEqual(['trades moved to column 3 of 7']);
  });

  test('a new press empties the last move’s report', async () => {
    await seat();
    liveTable.focusColumn('trades');
    await liveTable.press('{ArrowRight}');

    await liveTable.pressHeader('buys');

    expect(liveTable.announced()).toEqual([]);
  });

  test('a key that is no arrow leaves the columns where they stand', async () => {
    await seat();

    liveTable.focusColumn('trades');
    await liveTable.press('{Enter}');

    expect(liveTable.columnOrder()).toEqual(['lookback', 'trades', 'buys', 'sells', 'volume', 'vwap', 'change']);
  });

  test('every header reads its column’s name and nothing more', async () => {
    await seat();

    expect(liveTable.columnsNotReadingTheirName()).toEqual([]);
  });

  test('a menu appears only where the column asks for one', async () => {
    await seat();

    expect(liveTable.sortToggle('lookback')).not.toBeInTheDocument();
    expect(liveTable.sortToggleIn('trades')).toBeVisible();
  });

  test('an arrow pressed with Alt on a resize handle is left to the browser: no column moves or widens', async () => {
    await seat();
    await tabbing.to(liveTable.resizeHandleIn('trades'));
    const named = liveTable.resizeHandleIn('trades').getAttribute('aria-label');

    await liveTable.press('{Alt>}{ArrowRight}{/Alt}');

    expect(liveTable.columnOrder()).toEqual(['lookback', 'trades', 'buys', 'sells', 'volume', 'vwap', 'change']);
    expect(liveTable.resizeHandleIn('trades')).toHaveAccessibleName(String(named));
  });
});

describe('rows by hand', () => {
  test('every control says its tab stop outright, so a browser that tabs only to fields still reaches it', async () => {
    await seat();

    expect(liveTable.grip('this minute')).toHaveAttribute('tabindex', '0');
    expect(liveTable.sortToggleIn('trades')).toHaveAttribute('tabindex', '0');
    expect(liveTable.resizeHandleIn('trades')).toHaveAttribute('tabindex', '0');
    expect(await liveTable.openedMenuChoice('trades', 'ascending')).toHaveAttribute('tabindex', '0');
  });

  test('the keyboard walks a row down and back up', async () => {
    await seat();

    liveTable.focusRow('this minute');
    await liveTable.press('{ArrowDown}');
    expect(liveTable.lookbackNames()).toEqual(['last 5 minutes', 'this minute', 'last 15 minutes', 'this hour', 'session']);
    await liveTable.press('{ArrowUp}');
    expect(liveTable.lookbackNames()).toEqual(lookbacks);
  });

  test('an arrow pressed with Alt on a row is left to the browser: the row keeps its seat', async () => {
    await seat();
    liveTable.focusRow('this minute');

    await liveTable.press('{Alt>}{ArrowDown}{/Alt}');

    expect(liveTable.lookbackNames()).toEqual(lookbacks);
  });

  test('the top row cannot walk off the table', async () => {
    await seat();

    liveTable.focusRow('this minute');
    await liveTable.press('{ArrowUp}');

    expect(liveTable.lookbackNames()).toEqual(lookbacks);
  });

  test('a keyboard nudge says the move', async () => {
    await seat();

    liveTable.focusRow('this minute');
    await liveTable.press('{ArrowDown}');

    expect(liveTable.announced()).toEqual(['this minute moved to 2 of 5']);
  });
});

describe('sort criteria menus', () => {
  test('a direction chosen from the column menu sorts the rows', async () => {
    await seatTraded();

    await liveTable.choose('vwap', 'descending');

    expect(liveTable.lookbackNames()).toEqual(['last 15 minutes', 'this minute', 'this hour', 'session', 'last 5 minutes']);
    expect(liveTable.header('vwap')).toHaveAttribute('aria-sort', 'descending');
  });

  test('the sort keeps sorting as the values change', async () => {
    const feed = await seatTraded();

    await liveTable.choose('vwap', 'ascending');
    expect(liveTable.lookbackNames()).toEqual(['last 5 minutes', 'this hour', 'session', 'this minute', 'last 15 minutes']);

    await aCheapTradeArrives(feed);
    expect(liveTable.lookbackNames()).toEqual(['this minute', 'last 5 minutes', 'this hour', 'session', 'last 15 minutes']);
  });

  test('an arrow at the edge of a sorted table keeps the sort and adds no report', async () => {
    await seatTraded();
    await liveTable.choose('vwap', 'descending');

    liveTable.focusRow('last 15 minutes');
    await liveTable.press('{ArrowUp}');

    expect(liveTable.header('vwap')).toHaveAttribute('aria-sort', 'descending');
    expect(liveTable.lookbackNames()).toEqual(['last 15 minutes', 'this minute', 'this hour', 'session', 'last 5 minutes']);
    expect(liveTable.announced()).toEqual(['vwap sorted descending']);
  });

  test('choosing a sort says it', async () => {
    await seat();

    await liveTable.choose('trades', 'descending');
    expect(liveTable.announced()).toEqual(['trades sorted descending']);

    await liveTable.choose('trades', 'reset');
    expect(liveTable.announced()).toEqual(['trades sort reset']);
  });

  test('a sort on a second column replaces what the page said about the first', async () => {
    await seat();

    await liveTable.choose('trades', 'descending');
    await liveTable.choose('buys', 'ascending');

    expect(liveTable.announced()).toEqual(['buys sorted ascending']);
  });

  test('a table speaks through one move report', async () => {
    await seat();

    expect(liveTable.moveReports()).toHaveLength(1);
  });

  test('reset returns the rows to the order before the sort', async () => {
    await seatTraded();

    await liveTable.choose('vwap', 'descending');
    await liveTable.choose('vwap', 'reset');

    expect(liveTable.lookbackNames()).toEqual(lookbacks);
    expect(liveTable.header('vwap')).not.toHaveAttribute('aria-sort');
  });

  test('reset returns a row moved before the sort to the seat it held before the sort', async () => {
    await seatTraded();
    liveTable.focusRow('this minute');
    await liveTable.press('{ArrowDown}');
    const beforeTheSort = liveTable.lookbackNames();

    await liveTable.choose('vwap', 'descending');
    await liveTable.choose('vwap', 'reset');

    expect(beforeTheSort).not.toEqual(lookbacks);
    expect(liveTable.lookbackNames()).toEqual(beforeTheSort);
  });

  test('a hand on a row ends the sort and keeps the standing order', async () => {
    await seatTraded();

    await liveTable.choose('vwap', 'descending');
    expect(liveTable.lookbackNames()).toEqual(['last 15 minutes', 'this minute', 'this hour', 'session', 'last 5 minutes']);

    liveTable.focusRow('this hour');
    await liveTable.press('{ArrowUp}');

    expect(liveTable.lookbackNames()).toEqual(['last 15 minutes', 'this hour', 'this minute', 'session', 'last 5 minutes']);
    expect(liveTable.header('vwap')).not.toHaveAttribute('aria-sort');
  });

  test('the ended sort does not return when the values change', async () => {
    const feed = await seatTraded();
    await liveTable.choose('vwap', 'descending');
    liveTable.focusRow('this hour');
    await liveTable.press('{ArrowUp}');

    await aCheapTradeArrives(feed);

    expect(liveTable.lookbackNames()).toEqual(['last 15 minutes', 'this hour', 'this minute', 'session', 'last 5 minutes']);
  });
});

describe('animated moves', () => {
  test('a column walks the whole way right and back left, keypress after keypress, with no animation ending between, keeping the focus the moves take', async () => {
    blurFocusOnMoves();
    await seat();

    liveTable.focusColumn('trades');
    await liveTable.press('{ArrowRight}');
    await liveTable.press('{ArrowRight}');
    await liveTable.press('{ArrowRight}');
    await liveTable.press('{ArrowRight}');
    expect(liveTable.columnOrder()).toEqual(['lookback', 'buys', 'sells', 'volume', 'vwap', 'trades', 'change']);
    await liveTable.press('{ArrowRight}');
    expect(liveTable.columnOrder()).toEqual(['lookback', 'buys', 'sells', 'volume', 'vwap', 'trades', 'change']);

    await liveTable.press('{ArrowLeft}');
    expect(liveTable.columnOrder()).toEqual(['lookback', 'buys', 'sells', 'volume', 'trades', 'vwap', 'change']);
    await liveTable.press('{ArrowLeft}');
    await liveTable.press('{ArrowLeft}');
    await liveTable.press('{ArrowLeft}');
    expect(liveTable.columnOrder()).toEqual(['lookback', 'trades', 'buys', 'sells', 'volume', 'vwap', 'change']);
    await liveTable.press('{ArrowLeft}');
    expect(liveTable.columnOrder()).toEqual(['lookback', 'trades', 'buys', 'sells', 'volume', 'vwap', 'change']);
    expect(liveTable.header('trades')).toHaveFocus();
  });

  test('a row walks to the bottom and back to the top, keypress after keypress, with no animation ending between, keeping the focus the moves take', async () => {
    blurFocusOnMoves();
    await seat();

    liveTable.focusRow('this minute');
    await liveTable.press('{ArrowDown}');
    await liveTable.press('{ArrowDown}');
    await liveTable.press('{ArrowDown}');
    await liveTable.press('{ArrowDown}');
    expect(liveTable.lookbackNames()).toEqual(['last 5 minutes', 'last 15 minutes', 'this hour', 'session', 'this minute']);
    await liveTable.press('{ArrowDown}');
    expect(liveTable.lookbackNames()).toEqual(['last 5 minutes', 'last 15 minutes', 'this hour', 'session', 'this minute']);

    await liveTable.press('{ArrowUp}');
    expect(liveTable.lookbackNames()).toEqual(['last 5 minutes', 'last 15 minutes', 'this hour', 'this minute', 'session']);
    await liveTable.press('{ArrowUp}');
    await liveTable.press('{ArrowUp}');
    await liveTable.press('{ArrowUp}');
    expect(liveTable.lookbackNames()).toEqual(lookbacks);
    await liveTable.press('{ArrowUp}');
    expect(liveTable.lookbackNames()).toEqual(lookbacks);
    expect(liveTable.grip('this minute')).toHaveFocus();
  });
});

describe('a press of the mouse', () => {
  test('on a column keeps the focus there once it is let go, and an arrow moves the column next', async () => {
    await seat();
    const hand = aggregations.handOn('trades');

    await hand.press();
    await hand.letGo();
    expect(liveTable.header('trades')).toHaveFocus();
    await liveTable.press('{ArrowRight}');

    expect(liveTable.columnOrder()).toEqual(['lookback', 'buys', 'trades', 'sells', 'volume', 'vwap', 'change']);
  });

  test('on a row’s grip keeps the focus there once it is let go, and an arrow moves the row next', async () => {
    await seat();
    const hand = aggregations.handOnGrip(1);

    await hand.press();
    await hand.letGo();
    expect(liveTable.grip('this minute')).toHaveFocus();
    await liveTable.press('{ArrowDown}');

    expect(liveTable.lookbackNames()).toEqual(['last 5 minutes', 'this minute', 'last 15 minutes', 'this hour', 'session']);
  });

  test('on a column’s sort button picks up no column, so the last move’s report stands', async () => {
    const feed = await seatTraded();
    liveTable.focusColumn('trades');
    await liveTable.press('{ArrowRight}');

    await liveTable.pressSortToggle('buys');

    await aCheapTradeArrives(feed);
    expect(liveTable.announced()).toEqual(['trades moved to column 3 of 7']);
  });

  test('on a choice in the sort menu picks up no column, so the last move’s report stands', async () => {
    const feed = await seatTraded();
    liveTable.focusColumn('trades');
    await liveTable.press('{ArrowRight}');

    await liveTable.pressSortChoice('buys', 'descending');

    await aCheapTradeArrives(feed);
    expect(liveTable.announced()).toEqual(['trades moved to column 3 of 7']);
  });

  test('on the first or the last column picks up no column, so the last move’s report stands', async () => {
    const feed = await seatTraded();
    liveTable.focusColumn('trades');
    await liveTable.press('{ArrowRight}');

    await liveTable.pressHeader('lookback');
    await liveTable.pressHeader('change');

    await aCheapTradeArrives(feed);
    expect(liveTable.announced()).toEqual(['trades moved to column 3 of 7']);
  });
});
