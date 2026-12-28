import {waitFor} from '@testing-library/react';
import {feedIsSubscribed} from '@pages/Demos/__test_support';
import {broadcast, hangUpEveryFeed, listeningFeed, tradeFrame} from '@pages/Demos/__test_support/feed';
import {vanillaFrame} from '../../Frame/__test_support';
import arrangedColumnsHtml from '../ArrangedColumnsTable/Vanilla/arranged-columns-table.html?raw';
import {arrangedColumnsBoot} from '../ArrangedColumnsTable/Vanilla/boot';
import {columnsMovedMessage} from '../../columnsMovedMessage';
import {toldByTheTable} from '../../toldByTheTable';

describe('the arranged columns frame', () => {
  afterEach(() => {
    document.body.innerHTML = '';
    hangUpEveryFeed();
  });

  test('should give no row a grip and no column a menu or a handle', () => {
    vanillaFrame.standAs(arrangedColumnsHtml, arrangedColumnsBoot.into);

    expect(vanillaFrame.controls()).toEqual([]);
  });

  test('should move a column one place to the right on the right arrow, and keep the focus on its header', async () => {
    vanillaFrame.standAs(arrangedColumnsHtml, arrangedColumnsBoot.into);

    await vanillaFrame.moveColumnByKey('buys', '{ArrowRight}');

    expect(vanillaFrame.columnOrder()).toEqual(['lookback', 'trades', 'sells', 'buys', 'volume', 'vwap', 'change']);
    expect(vanillaFrame.header('buys')).toHaveFocus();
  });

  test('should say where a moved column landed', async () => {
    vanillaFrame.standAs(arrangedColumnsHtml, arrangedColumnsBoot.into);

    await vanillaFrame.moveColumnByKey('buys', '{ArrowRight}');

    expect(vanillaFrame.moveReport()).toHaveTextContent('buys moved to column 4 of 7');
  });

  test('should keep the first column first when the column beside it is moved toward it', async () => {
    vanillaFrame.standAs(arrangedColumnsHtml, arrangedColumnsBoot.into);

    await vanillaFrame.moveColumnByKey('trades', '{ArrowLeft}');

    expect(vanillaFrame.columnOrder()).toEqual(['lookback', 'trades', 'buys', 'sells', 'volume', 'vwap', 'change']);
  });

  test('should keep the last column last when the column beside it is moved toward it', async () => {
    vanillaFrame.standAs(arrangedColumnsHtml, arrangedColumnsBoot.into);

    await vanillaFrame.moveColumnByKey('vwap', '{ArrowRight}');

    expect(vanillaFrame.columnOrder()).toEqual(['lookback', 'trades', 'buys', 'sells', 'volume', 'vwap', 'change']);
  });

  test('should fold each trade into the lookbacks', async () => {
    const feed = await listeningFeed();
    vanillaFrame.standAs(arrangedColumnsHtml, arrangedColumnsBoot.into, {feed});
    await feedIsSubscribed(feed);

    broadcast(feed, [tradeFrame(100), tradeFrame(101, 1700000000000 - 120000)]);

    await waitFor(() => expect(vanillaFrame.cell('session', 'trades')).toHaveTextContent('2'));
    expect(vanillaFrame.cell('this minute', 'trades')).toHaveTextContent('1');
  });
});

describe('a column the reader holds in the arranged columns frame', () => {
  const firstOrder = ['lookback', 'trades', 'buys', 'sells', 'volume', 'vwap', 'change'];

  afterEach(() => {
    document.body.innerHTML = '';
    hangUpEveryFeed();
  });

  test('should stay in its place when an arrow key is pressed', async () => {
    const feed = await listeningFeed();
    vanillaFrame.standAs(arrangedColumnsHtml, arrangedColumnsBoot.into, {feed});
    await feedIsSubscribed(feed);
    const hand = vanillaFrame.handOn('trades');
    await hand.press();

    await vanillaFrame.moveColumnByKey('trades', '{ArrowRight}');
    await hand.letGo();

    broadcast(feed, [tradeFrame(100)]);
    await waitFor(() => expect(vanillaFrame.numberIn('session', 'trades')).toBe('1'));
    expect(vanillaFrame.columnOrder()).toEqual(firstOrder);
  });

  test('should keep an arrow key from moving any other column', async () => {
    const feed = await listeningFeed();
    vanillaFrame.standAs(arrangedColumnsHtml, arrangedColumnsBoot.into, {feed});
    await feedIsSubscribed(feed);
    const hand = vanillaFrame.handOn('trades');
    await hand.press();

    await vanillaFrame.moveColumnByKey('buys', '{ArrowRight}');
    await hand.letGo();

    broadcast(feed, [tradeFrame(100)]);
    await waitFor(() => expect(vanillaFrame.numberIn('session', 'trades')).toBe('1'));
    expect(vanillaFrame.columnOrder()).toEqual(firstOrder);
  });
});

describe('what the arranged columns frame tells its page', () => {
  const landings: string[] = [];
  const arrangements: (readonly string[])[] = [];
  const hearing = ({data}: MessageEvent): void => {
    columnsMovedMessage.heard(data).map(columns => landings.push(columns));
    toldByTheTable.heard(data).map(({arrangement}) => arrangements.push(arrangement));
  };

  beforeEach(() => {
    landings.length = 0;
    arrangements.length = 0;
    window.addEventListener('message', hearing);
  });

  afterEach(() => {
    window.removeEventListener('message', hearing);
    document.body.innerHTML = '';
  });

  test('should be the columns in their first order as it stands', async () => {
    vanillaFrame.standAs(arrangedColumnsHtml, arrangedColumnsBoot.into);

    await waitFor(() => expect(arrangements).toEqual([['lookback', 'trades', 'buys', 'sells', 'volume', 'vwap', 'change']]));
  });

  test('should be no landing for a column let go where it was pressed', async () => {
    vanillaFrame.standAs(arrangedColumnsHtml, arrangedColumnsBoot.into);
    const hand = vanillaFrame.handOn('trades');
    await hand.press();
    await hand.letGo();

    await vanillaFrame.moveColumnByKey('trades', '{ArrowRight}');

    await waitFor(() => expect(landings).toContain('buys,trades,sells,volume,vwap'));
    expect(landings).not.toContain('trades,buys,sells,volume,vwap');
  });

  test('should be no landing for an arrow key pressed on a column being held', async () => {
    vanillaFrame.standAs(arrangedColumnsHtml, arrangedColumnsBoot.into);
    const hand = vanillaFrame.handOn('trades');
    await hand.press();
    await vanillaFrame.moveColumnByKey('trades', '{ArrowRight}');
    await hand.letGo();

    await vanillaFrame.moveColumnByKey('trades', '{ArrowRight}');

    await waitFor(() => expect(landings).toContain('buys,trades,sells,volume,vwap'));
    expect(landings).not.toContain('trades,buys,sells,volume,vwap');
  });

  test('should be no landing for an arrow key pressed on another column while one is held', async () => {
    vanillaFrame.standAs(arrangedColumnsHtml, arrangedColumnsBoot.into);
    const hand = vanillaFrame.handOn('trades');
    await hand.press();
    await vanillaFrame.moveColumnByKey('buys', '{ArrowRight}');
    await hand.letGo();

    await vanillaFrame.moveColumnByKey('trades', '{ArrowRight}');

    await waitFor(() => expect(landings).toContain('buys,trades,sells,volume,vwap'));
    expect(landings).not.toContain('trades,buys,sells,volume,vwap');
  });
});
