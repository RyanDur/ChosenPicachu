import {waitFor} from '@testing-library/react';
import {blurFocusOnMoves} from '@__test_support/focus';
import {feedIsSubscribed} from '@pages/Demos/__test_support';
import {broadcast, hangUpEveryFeed, listeningFeed, tradeFrame} from '@pages/Demos/__test_support/feed';
import {vanillaFrame} from '../../Frame/__test_support';
import {rowsMovedMessage} from '../../rowsMovedMessage';
import arrangedRowsHtml from '../ArrangedRowsTable/Vanilla/arranged-rows-table.html?raw';
import {arrangedRowsBoot} from '../ArrangedRowsTable/Vanilla/boot';

describe('the arranged rows frame', () => {
  const rowsTold: string[] = [];
  const hearing = ({data}: MessageEvent): void => {
    rowsMovedMessage.heard(data).map(rows => rowsTold.push(rows));
  };

  beforeEach(() => {
    rowsTold.length = 0;
    window.addEventListener('message', hearing);
  });

  afterEach(() => {
    window.removeEventListener('message', hearing);
    document.body.innerHTML = '';
    hangUpEveryFeed();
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
    const feed = await listeningFeed();
    vanillaFrame.standAs(arrangedRowsHtml, arrangedRowsBoot.into, {feed});
    await feedIsSubscribed(feed);
    await vanillaFrame.moveRowByKey(5, '{ArrowUp}');

    broadcast(feed, [tradeFrame(100)]);

    await waitFor(() => expect(vanillaFrame.numberIn('session', 'trades')).toBe('1'));
    expect(vanillaFrame.lookbackNames()).toEqual(['this minute', 'last 5 minutes', 'last 15 minutes', 'session', 'this hour']);
  });

  test('should move a column one place to the right on the right arrow', async () => {
    vanillaFrame.standAs(arrangedRowsHtml, arrangedRowsBoot.into);

    await vanillaFrame.moveColumnByKey('trades', '{ArrowRight}');

    expect(vanillaFrame.columnOrder()).toEqual(['lookback', 'buys', 'trades', 'sells', 'volume', 'vwap', 'change']);
  });

  test('should tell the page no rows when a row is lifted and let go where it was', async () => {
    vanillaFrame.standAs(arrangedRowsHtml, arrangedRowsBoot.into);

    await vanillaFrame.liftAndLetGo(3);

    await vanillaFrame.moveRowByKey(3, '{ArrowUp}');
    await waitFor(() => expect(rowsTold).toEqual(['minute,fifteen-minutes,five-minutes,hour,session']));
  });
});
