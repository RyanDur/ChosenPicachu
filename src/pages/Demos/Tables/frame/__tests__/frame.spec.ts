import {waitFor} from '@testing-library/react';
import {standInFeed, Feed, feedFrames} from '@components/market/__test_support';
import {vanillaFrame} from '../__test_support';
import {blurFocusOnMoves} from '@__test_support/blurFocusOnMoves';
import {columnSortMessage} from '../../ordering';
import {rowsMovedMessage} from '../../rowOrder';
import {rowsFactsMessage, type RowsFacts} from '../../tableFacts';
import orderedRowsHtml from '../../builds/OrderedRowsTable/vanilla/ordered-rows-table.html?raw';
import {orderingBoot} from '../vanilla/ordering';

describe('the frame table', () => {
  it('should show the captioned table with its rows and its move report before its script runs', () => {
    vanillaFrame.arrive();

    expect(vanillaFrame.table()).toBeInTheDocument();
    expect(vanillaFrame.lookbackNames()).toEqual(['this minute', 'last 5 minutes', 'last 15 minutes', 'this hour', 'session']);
    expect(vanillaFrame.moveReport()).toBeInTheDocument();
  });

  it('should make every movable header a tab stop and leave the anchored edges out', () => {
    vanillaFrame.stand();

    ['trades', 'buys', 'sells', 'volume', 'vwap'].forEach(movable => expect(vanillaFrame.header(movable)).toHaveAttribute('tabindex', '0'));
    expect(vanillaFrame.header('lookback')).not.toHaveAttribute('tabindex');
    expect(vanillaFrame.header('change')).not.toHaveAttribute('tabindex');
  });

  it('should refuse to stand a table whose header names no column, rather than seat its cells a column off', () => {
    expect(() => vanillaFrame.standWithHeaderUnnamed('trades')).toThrow('a sortable table’s header names no column');
  });

  it('should move a row one seat per press after its own grip has been reseated', async () => {
    vanillaFrame.stand();

    await vanillaFrame.moveRowByKey(5, '{ArrowUp}');
    await vanillaFrame.press('{ArrowUp}');

    expect(vanillaFrame.lookbackNames()).toEqual(['this minute', 'last 5 minutes', 'session', 'last 15 minutes', 'this hour']);
    expect(vanillaFrame.moveReport()).toHaveTextContent('session moved to 3 of 5');
  });

  it('a new press empties the last move’s report', async () => {
    vanillaFrame.stand();
    await vanillaFrame.moveColumnByKey('trades', '{ArrowRight}');
    expect(vanillaFrame.moveReport()).toHaveTextContent('trades moved to column 3 of 7');

    await vanillaFrame.pressHeader('buys');

    expect(vanillaFrame.moveReport()).toHaveTextContent(/^$/);
  });

  it('should sort buys from its menu after trades walks past it', async () => {
    vanillaFrame.stand();

    await vanillaFrame.moveColumnByKey('trades', '{ArrowRight}');
    await vanillaFrame.choose('buys', 'descending');

    expect(vanillaFrame.header('buys')).toHaveAttribute('aria-sort', 'descending');
    expect(vanillaFrame.moveReport()).toHaveTextContent('buys sorted descending');
  });

  it('should sort by a menu button’s value when its words say something else', async () => {
    vanillaFrame.standWithSortChoiceWorded('buys', 'descending', 'most first');

    await vanillaFrame.chooseWorded('buys', 'most first');

    expect(vanillaFrame.header('buys')).toHaveAttribute('aria-sort', 'descending');
    expect(vanillaFrame.moveReport()).toHaveTextContent('buys sorted descending');
  });

  afterEach(() => {
    document.body.innerHTML = '';
    standInFeed.hangUpAll();
  });

  it('without a feed the starting zeros stand', () => {
    vanillaFrame.stand();

    expect(vanillaFrame.lookbackNames()).toEqual(['this minute', 'last 5 minutes', 'last 15 minutes', 'this hour', 'session']);
    expect(vanillaFrame.cell('this minute', 'trades')).toHaveTextContent('0');
  });

  it('a sort with no values still announces its direction', async () => {
    vanillaFrame.stand();

    await vanillaFrame.choose('trades', 'descending');

    expect(vanillaFrame.lookbackNames()).toEqual(['this minute', 'last 5 minutes', 'last 15 minutes', 'this hour', 'session']);
    expect(vanillaFrame.cell('this minute', 'trades')).toHaveTextContent('0');
    expect(vanillaFrame.header('trades')).toHaveAttribute('aria-sort', 'descending');
  });

  it('reset ends the sort and withdraws the announcement', async () => {
    vanillaFrame.stand();

    await vanillaFrame.choose('buys', 'ascending');
    expect(vanillaFrame.header('buys')).toHaveAttribute('aria-sort', 'ascending');
    await vanillaFrame.choose('buys', 'reset');

    expect(vanillaFrame.lookbackNames()).toEqual(['this minute', 'last 5 minutes', 'last 15 minutes', 'this hour', 'session']);
    expect(vanillaFrame.header('buys')).not.toHaveAttribute('aria-sort');
  });

  it('choosing a sort says it', async () => {
    vanillaFrame.stand();

    await vanillaFrame.choose('buys', 'ascending');
    expect(vanillaFrame.moveReport()).toHaveTextContent('buys sorted ascending');

    await vanillaFrame.choose('buys', 'reset');
    expect(vanillaFrame.moveReport()).toHaveTextContent('buys sort reset');
  });

  it('a new sort releases the old column', async () => {
    vanillaFrame.stand();

    await vanillaFrame.choose('buys', 'ascending');
    expect(vanillaFrame.header('buys')).toHaveAttribute('aria-sort', 'ascending');
    await vanillaFrame.choose('trades', 'descending');

    expect(vanillaFrame.header('buys')).not.toHaveAttribute('aria-sort');
    expect(vanillaFrame.header('trades')).toHaveAttribute('aria-sort', 'descending');
  });

  it('trades fold into the lookbacks', async () => {
    const feed = await standInFeed.listens();
    vanillaFrame.stand({feed});
    await standInFeed.waitsForSubscriber(feed);

    standInFeed.broadcast(feed, [feedFrames.trade(100), feedFrames.trade(101, 1700000000000 - 120000)]);

    await waitFor(() => expect(vanillaFrame.cell('session', 'trades')).toHaveTextContent('2'));
    expect(vanillaFrame.cell('this minute', 'trades')).toHaveTextContent('1');
  });

  it('a number a trade moves is marked', async () => {
    const feed = await standInFeed.listens();
    vanillaFrame.stand({feed});
    await standInFeed.waitsForSubscriber(feed);
    standInFeed.broadcast(feed, [feedFrames.trade(100)]);
    await waitFor(() => expect(vanillaFrame.cell('this minute', 'trades')).toHaveTextContent('1'));

    standInFeed.broadcast(feed, [feedFrames.trade(101, 1700000001000)]);

    await waitFor(() => expect(vanillaFrame.markOn('this minute', 'vwap')).toBe('up'));
  });

  it('a mark clears from a number the next trade leaves as it is', async () => {
    const feed = await standInFeed.listens();
    vanillaFrame.stand({feed});
    await standInFeed.waitsForSubscriber(feed);
    standInFeed.broadcast(feed, [feedFrames.trade(100, 1700000000000, '0.01', 'bought')]);
    await waitFor(() => expect(vanillaFrame.cell('this minute', 'trades')).toHaveTextContent('1'));
    standInFeed.broadcast(feed, [feedFrames.trade(101, 1700000001000, '0.01', 'sold')]);
    await waitFor(() => expect(vanillaFrame.markOn('this minute', 'sells')).toBe('up'));

    standInFeed.broadcast(feed, [feedFrames.trade(102, 1700000002000, '0.01', 'bought')]);

    await waitFor(() => expect(vanillaFrame.markOn('this minute', 'sells')).toBe('none'));
  });

  it('the keyboard walks a column', async () => {
    vanillaFrame.stand();

    await vanillaFrame.moveColumnByKey('trades', '{ArrowRight}');

    expect(vanillaFrame.columnOrder()).toEqual(['lookback', 'buys', 'trades', 'sells', 'volume', 'vwap', 'change']);
  });

  it('a column walks right to the end and left back home, keypress after keypress, keeping the focus the moves take', async () => {
    blurFocusOnMoves();
    vanillaFrame.stand();

    const trades = vanillaFrame.header('trades');
    vanillaFrame.focusColumn('trades');
    await vanillaFrame.press('{ArrowRight}{ArrowRight}{ArrowRight}{ArrowRight}{ArrowRight}');
    expect(vanillaFrame.columnOrder()).toEqual(['lookback', 'buys', 'sells', 'volume', 'vwap', 'trades', 'change']);

    await vanillaFrame.press('{ArrowLeft}{ArrowLeft}{ArrowLeft}{ArrowLeft}{ArrowLeft}');
    expect(vanillaFrame.columnOrder()).toEqual(['lookback', 'trades', 'buys', 'sells', 'volume', 'vwap', 'change']);
    expect(trades).toHaveFocus();
  });

  it('a row walks to the bottom and back to the top, keypress after keypress, keeping the focus the moves take', async () => {
    blurFocusOnMoves();
    vanillaFrame.stand();

    const grip = vanillaFrame.grip('this minute');
    vanillaFrame.focusRow('this minute');
    await vanillaFrame.press('{ArrowDown}{ArrowDown}{ArrowDown}{ArrowDown}{ArrowDown}');
    expect(vanillaFrame.lookbackNames()).toEqual(['last 5 minutes', 'last 15 minutes', 'this hour', 'session', 'this minute']);

    await vanillaFrame.press('{ArrowUp}{ArrowUp}{ArrowUp}{ArrowUp}{ArrowUp}');
    expect(vanillaFrame.lookbackNames()).toEqual(['this minute', 'last 5 minutes', 'last 15 minutes', 'this hour', 'session']);
    expect(grip).toHaveFocus();
  });

  it('the first seat is anchored', async () => {
    vanillaFrame.stand();

    await vanillaFrame.moveColumnByKey('trades', '{ArrowLeft}');

    expect(vanillaFrame.columnOrder()).toEqual(['lookback', 'trades', 'buys', 'sells', 'volume', 'vwap', 'change']);
  });

  it('the fold finds its columns after they move', async () => {
    const feed = await standInFeed.listens();
    vanillaFrame.stand({feed});
    await standInFeed.waitsForSubscriber(feed);
    await vanillaFrame.moveColumnByKey('trades', '{ArrowRight}');

    standInFeed.broadcast(feed, [feedFrames.trade(100, 1700000000000, '0.01', 'sold')]);

    await waitFor(() => expect(['buys', 'trades', 'sells'].map(column => vanillaFrame.numberIn('session', column))).toEqual(['0', '1', '1']));
  });

  it('the keyboard walks a row, and its label follows', async () => {
    vanillaFrame.stand();

    await vanillaFrame.moveRowByKey(1, '{ArrowDown}');

    expect(vanillaFrame.lookbackNames()).toEqual(['last 5 minutes', 'this minute', 'last 15 minutes', 'this hour', 'session']);
    expect(vanillaFrame.grip('this minute')).toHaveAccessibleName('move row 2');
  });

  it('a row nudge says the move', async () => {
    vanillaFrame.stand();

    await vanillaFrame.moveRowByKey(1, '{ArrowDown}');

    expect(vanillaFrame.moveReport()).toHaveTextContent('this minute moved to 2 of 5');
  });

  it('a column walk says the move', async () => {
    vanillaFrame.stand();

    await vanillaFrame.moveColumnByKey('trades', '{ArrowRight}');

    expect(vanillaFrame.moveReport()).toHaveTextContent('trades moved to column 3 of 7');
  });

  it('the last seat clamps the walk', async () => {
    vanillaFrame.stand();

    await vanillaFrame.moveRowByKey(5, '{ArrowDown}');

    expect(vanillaFrame.lookbackNames()).toEqual(['this minute', 'last 5 minutes', 'last 15 minutes', 'this hour', 'session']);
  });

  it('a hand that lifts a row and drops it where it was leaves the sort standing', async () => {
    vanillaFrame.stand();

    await vanillaFrame.choose('trades', 'ascending');
    expect(vanillaFrame.header('trades')).toHaveAttribute('aria-sort', 'ascending');

    await vanillaFrame.liftAndLetGo(1);

    expect(vanillaFrame.header('trades')).toHaveAttribute('aria-sort', 'ascending');
    expect(vanillaFrame.lookbackNames()).toEqual(['this minute', 'last 5 minutes', 'last 15 minutes', 'this hour', 'session']);
  });

  it('a keyboard nudge ends the sort and keeps the rows where it left them', async () => {
    vanillaFrame.stand();

    await vanillaFrame.choose('trades', 'ascending');
    expect(vanillaFrame.header('trades')).toHaveAttribute('aria-sort', 'ascending');

    await vanillaFrame.moveRowByKey(1, '{ArrowDown}');

    expect(vanillaFrame.header('trades')).not.toHaveAttribute('aria-sort');
    expect(vanillaFrame.lookbackNames()).toEqual(['last 5 minutes', 'this minute', 'last 15 minutes', 'this hour', 'session']);
  });

  it('a keyboard nudge at the rail keeps the sort and adds no report', async () => {
    vanillaFrame.stand();

    await vanillaFrame.choose('trades', 'ascending');
    expect(vanillaFrame.header('trades')).toHaveAttribute('aria-sort', 'ascending');

    await vanillaFrame.moveRowByKey(1, '{ArrowUp}');

    expect(vanillaFrame.header('trades')).toHaveAttribute('aria-sort', 'ascending');
    expect(vanillaFrame.lookbackNames()).toEqual(['this minute', 'last 5 minutes', 'last 15 minutes', 'this hour', 'session']);
    expect(vanillaFrame.moveReport()).toHaveTextContent('trades sorted ascending');
  });

  it('the sort stands while trades land', async () => {
    const feed = await standInFeed.listens();
    vanillaFrame.stand({feed});
    await standInFeed.waitsForSubscriber(feed);
    await vanillaFrame.choose('trades', 'descending');

    standInFeed.broadcast(feed, [feedFrames.trade(100), feedFrames.trade(101, 1700000000000 - 120000)]);

    await waitFor(() =>
      expect(vanillaFrame.lookbackNames()).toEqual(['last 5 minutes', 'last 15 minutes', 'this hour', 'session', 'this minute']));
    expect(vanillaFrame.header('trades')).toHaveAttribute('aria-sort', 'descending');
  });
});

describe('a press of the mouse in the frame table', () => {
  afterEach(() => {
    document.body.innerHTML = '';
    standInFeed.hangUpAll();
  });

  it('on a column keeps the focus there once it is let go, and an arrow moves the column next', async () => {
    vanillaFrame.stand();
    const mouseButton = vanillaFrame.mouseButtonOn('trades');

    await mouseButton.press();
    await mouseButton.letGo();
    expect(vanillaFrame.header('trades')).toHaveFocus();
    await vanillaFrame.press('{ArrowRight}');

    expect(vanillaFrame.columnOrder()).toEqual(['lookback', 'buys', 'trades', 'sells', 'volume', 'vwap', 'change']);
  });

  it('on a row’s grip keeps the focus there once it is let go, and an arrow moves the row next', async () => {
    vanillaFrame.stand();

    await vanillaFrame.liftAndLetGo(1);
    expect(vanillaFrame.grip('this minute')).toHaveFocus();
    await vanillaFrame.press('{ArrowDown}');

    expect(vanillaFrame.lookbackNames()).toEqual(['last 5 minutes', 'this minute', 'last 15 minutes', 'this hour', 'session']);
  });

  it('on a column’s sort button picks up no column, so the last move’s report stands', async () => {
    const feed = await standInFeed.listens();
    vanillaFrame.stand({feed});
    await standInFeed.waitsForSubscriber(feed);
    await vanillaFrame.moveColumnByKey('trades', '{ArrowRight}');

    await vanillaFrame.pressSortToggle('buys');
    standInFeed.broadcast(feed, [feedFrames.trade(100)]);
    await waitFor(() => expect(vanillaFrame.numberIn('this minute', 'trades')).toBe('1'));

    expect(vanillaFrame.moveReport()).toHaveTextContent('trades moved to column 3 of 7');
  });

  it('on a choice in the sort menu picks up no column, so the last move’s report stands', async () => {
    const feed = await standInFeed.listens();
    vanillaFrame.stand({feed});
    await standInFeed.waitsForSubscriber(feed);
    await vanillaFrame.moveColumnByKey('trades', '{ArrowRight}');

    await vanillaFrame.pressSortChoice('buys', 'descending');
    standInFeed.broadcast(feed, [feedFrames.trade(100)]);
    await waitFor(() => expect(vanillaFrame.numberIn('this minute', 'trades')).toBe('1'));

    expect(vanillaFrame.moveReport()).toHaveTextContent('trades moved to column 3 of 7');
  });
});

describe('the rows the reader arranged in the frame table', () => {
  const now = 1700000000000;
  const rowsMoved: string[] = [];
  const orderingsTold: string[] = [];
  const rowsFactsHeard: RowsFacts[] = [];
  const lastRowsFacts = (): RowsFacts => rowsFactsHeard[rowsFactsHeard.length - 1];
  const hearing = ({data}: MessageEvent): void => {
    rowsMovedMessage.heard(data).map(rows => rowsMoved.push(rows));
    columnSortMessage.heard(data).map(ordering =>
      orderingsTold.push(ordering.map(({column, direction}) => `${column}, ${direction}`).orElse('none')));
    rowsFactsMessage.heard(data).map(facts => rowsFactsHeard.push(facts));
  };

  const standTraded = async (): Promise<Feed> => {
    const feed = await standInFeed.listens();
    vanillaFrame.stand({feed});
    await standInFeed.waitsForSubscriber(feed);
    standInFeed.broadcast(feed, [feedFrames.trade(100, now, '0.25'), feedFrames.trade(101, now - 1800000, '0.10')]);
    await waitFor(() => expect(vanillaFrame.numberIn('this hour', 'trades')).toBe('2'));
    return feed;
  };

  beforeEach(() => {
    rowsMoved.length = 0;
    orderingsTold.length = 0;
    rowsFactsHeard.length = 0;
    window.addEventListener('message', hearing);
  });

  afterEach(() => {
    window.removeEventListener('message', hearing);
    document.body.innerHTML = '';
    standInFeed.hangUpAll();
  });

  it('should come back as the reader left them when the reader resets a sort', async () => {
    await standTraded();
    await vanillaFrame.moveRowByKey(5, '{ArrowUp}');
    await vanillaFrame.choose('volume', 'descending');
    expect(vanillaFrame.lookbackNames()).toEqual(['session', 'this hour', 'this minute', 'last 5 minutes', 'last 15 minutes']);

    await vanillaFrame.choose('volume', 'reset');

    expect(vanillaFrame.lookbackNames()).toEqual(['this minute', 'last 5 minutes', 'last 15 minutes', 'session', 'this hour']);
  });

  it('should be told to the page again, ordered by no measure, when the reader resets a sort', async () => {
    const tradersRows = ['this minute', 'last 5 minutes', 'last 15 minutes', 'this hour', 'session'];
    await standTraded();
    await vanillaFrame.choose('volume', 'descending');
    await waitFor(() => expect(lastRowsFacts()).toEqual({
      held: tradersRows,
      handed: ['this hour', 'session', 'this minute', 'last 5 minutes', 'last 15 minutes'],
      orderedBy: {column: 'volume', direction: 'descending'}
    }));

    await vanillaFrame.choose('volume', 'reset');

    await waitFor(() => expect(lastRowsFacts()).toEqual({held: tradersRows, handed: tradersRows}));
  });

  it('should be told to the page as they were showing, ordered by no measure, when a row of a sorted table moves', async () => {
    const asTheyNowStand = ['session', 'this hour', 'this minute', 'last 5 minutes', 'last 15 minutes'];
    await standTraded();
    await vanillaFrame.choose('volume', 'descending');

    await vanillaFrame.moveRowByKey(1, '{ArrowDown}');

    await waitFor(() => expect(lastRowsFacts()).toEqual({held: asTheyNowStand, handed: asTheyNowStand}));
  });

  it('should say in part 8’s own markup which measure the reader ordered them by', async () => {
    vanillaFrame.standAs(orderedRowsHtml, orderingBoot.into);

    await vanillaFrame.choose('volume', 'descending');

    expect(vanillaFrame.moveReport()).toHaveTextContent('volume sorted descending');
  });

  it('should keep their ordering, and tell the page no rows, when a row of a sorted table is lifted and let go where it was', async () => {
    const feed = await standTraded();
    await vanillaFrame.choose('volume', 'descending');

    await vanillaFrame.liftAndLetGo(1);

    standInFeed.broadcast(feed, [feedFrames.trade(102, now, '0.01')]);
    await waitFor(() => expect(vanillaFrame.numberIn('this hour', 'trades')).toBe('3'));
    expect(lastRowsFacts()).toEqual({
      held: ['this minute', 'last 5 minutes', 'last 15 minutes', 'this hour', 'session'],
      handed: ['this hour', 'session', 'this minute', 'last 5 minutes', 'last 15 minutes'],
      orderedBy: {column: 'volume', direction: 'descending'}
    });
    await vanillaFrame.moveRowByKey(1, '{ArrowDown}');
    await waitFor(() => expect(rowsMoved).toEqual(['session,hour,minute,five-minutes,fifteen-minutes']));
    expect(orderingsTold).toEqual(['volume, descending']);
  });
});
