import {waitFor} from '@testing-library/react';
import {blurFocusOnMoves} from '@__test_support/blurFocusOnMoves';
import {standInFeed, feedFrames} from '@components/market/__test_support';
import {vanillaFrame} from '../../frame/__test_support';
import {rowsMovedMessage} from '../../rowOrder';
import arrangedRowsHtml from '../ArrangedRowsTable/vanilla/arranged-rows-table.html?raw';
import {arrangedRowsBoot} from '../ArrangedRowsTable/vanilla/boot';

const firstOrder = ['this minute', 'last 5 minutes', 'last 15 minutes', 'this hour', 'session'];

describe('the arranged rows frame', () => {
  const rowsMoved: string[] = [];
  const hearing = ({data}: MessageEvent): void => {
    rowsMovedMessage.heard(data).map(rows => rowsMoved.push(rows));
  };

  beforeEach(() => {
    rowsMoved.length = 0;
    window.addEventListener('message', hearing);
  });

  afterEach(() => {
    window.removeEventListener('message', hearing);
    document.body.innerHTML = '';
    standInFeed.hangUpAll();
  });

  test('should move a row one place up on the up arrow, and keep the focus on its grip', async () => {
    blurFocusOnMoves();
    vanillaFrame.standAs(arrangedRowsHtml, arrangedRowsBoot.into);

    await vanillaFrame.moveRowByKey(5, '{ArrowUp}');

    expect(vanillaFrame.lookbackNames()).toEqual(['this minute', 'last 5 minutes', 'last 15 minutes', 'session', 'this hour']);
    expect(vanillaFrame.grip('session')).toHaveFocus();
  });

  test('should move the first row one place down on the down arrow, and name its grip for its new place', async () => {
    vanillaFrame.standAs(arrangedRowsHtml, arrangedRowsBoot.into);

    await vanillaFrame.moveRowByKey(1, '{ArrowDown}');

    expect(vanillaFrame.lookbackNames()).toEqual(['last 5 minutes', 'this minute', 'last 15 minutes', 'this hour', 'session']);
    expect(vanillaFrame.grip('this minute')).toHaveAccessibleName('move row 2');
  });

  test('should keep a moved row where the reader put it when a trade arrives', async () => {
    const feed = await standInFeed.listens();
    vanillaFrame.standAs(arrangedRowsHtml, arrangedRowsBoot.into, {feed});
    await standInFeed.waitsForSubscriber(feed);
    await vanillaFrame.moveRowByKey(5, '{ArrowUp}');

    standInFeed.broadcast(feed, [feedFrames.trade(100)]);

    await waitFor(() => expect(vanillaFrame.numberIn('session', 'trades')).toBe('1'));
    expect(vanillaFrame.lookbackNames()).toEqual(['this minute', 'last 5 minutes', 'last 15 minutes', 'session', 'this hour']);
  });

  test('should move a column one place to the right on the right arrow', async () => {
    vanillaFrame.standAs(arrangedRowsHtml, arrangedRowsBoot.into);

    await vanillaFrame.moveColumnByKey('trades', '{ArrowRight}');

    expect(vanillaFrame.columnOrder()).toEqual(['lookback', 'buys', 'trades', 'sells', 'volume', 'vwap', 'change']);
  });

  test('should tell the page no rows when the up arrow is pressed on the first row', async () => {
    vanillaFrame.standAs(arrangedRowsHtml, arrangedRowsBoot.into);

    await vanillaFrame.moveRowByKey(1, '{ArrowUp}');

    await vanillaFrame.moveRowByKey(3, '{ArrowUp}');
    await waitFor(() => expect(rowsMoved).toEqual(['minute,fifteen-minutes,five-minutes,hour,session']));
  });

  test('should leave the rows as they are for an arrow key pressed on a row being held', async () => {
    vanillaFrame.standAs(arrangedRowsHtml, arrangedRowsBoot.into);
    const mouseButton = vanillaFrame.mouseButtonOnGrip(3);
    await mouseButton.press();

    await vanillaFrame.moveRowByKey(3, '{ArrowDown}');

    expect(vanillaFrame.lookbackNames()).toEqual(firstOrder);
    await mouseButton.letGo();
    await vanillaFrame.moveRowByKey(3, '{ArrowUp}');
    await waitFor(() => expect(rowsMoved).toEqual(['minute,fifteen-minutes,five-minutes,hour,session']));
  });

  test('should leave the rows as they are for an arrow key pressed on a row while a column is held', async () => {
    vanillaFrame.standAs(arrangedRowsHtml, arrangedRowsBoot.into);
    const mouseButton = vanillaFrame.mouseButtonOn('trades');
    await mouseButton.press();

    await vanillaFrame.moveRowByKey(3, '{ArrowDown}');

    expect(vanillaFrame.lookbackNames()).toEqual(firstOrder);
    await mouseButton.letGo();
  });

  test('should tell the page no rows when a row is lifted and let go where it was', async () => {
    vanillaFrame.standAs(arrangedRowsHtml, arrangedRowsBoot.into);

    await vanillaFrame.liftAndLetGo(3);

    await vanillaFrame.moveRowByKey(3, '{ArrowUp}');
    await waitFor(() => expect(rowsMoved).toEqual(['minute,fifteen-minutes,five-minutes,hour,session']));
  });
});
