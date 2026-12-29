import {render, waitFor} from '@testing-library/react';
import {TestApp} from '@__test_support/TestApp';
import {
  feedIsSubscribed, broadcast, hangUpEveryFeed, listeningFeed, tradeFrame
} from '@components/market/__test_support';
import {LiveMarket} from '@pages/Demos/LiveMarket';
import {aggregations} from '@pages/Demos/Tables/__test_support';
import {bothWorlds, vanillaFrame} from '../../frame/__test_support';
import {WidenedColumnsTable} from '../WidenedColumnsTable';
import widenedColumnsHtml from '../WidenedColumnsTable/vanilla/widened-columns-table.html?raw';
import {orderingBoot} from '../../frame/vanilla/ordering';

describe('the two worlds of part 9 deal the same table', () => {
  afterEach(() => {
    document.body.innerHTML = '';
    hangUpEveryFeed();
  });

  test('should stand the frame markup exactly as the react table renders', async () => {
    const {react, vanilla} = await bothWorlds.shapesOf(<WidenedColumnsTable/>, widenedColumnsHtml, orderingBoot.into);

    expect(vanilla).toEqual(react);
  });

  test('should mark a ticked cell the same way in both worlds', async () => {
    const first = tradeFrame(100);
    const second = tradeFrame(101, 1700000001000);
    const reactFeed = await listeningFeed();
    const {unmount} = render(<TestApp at="/" feed={reactFeed}><LiveMarket><WidenedColumnsTable/></LiveMarket></TestApp>);
    await aggregations.afterItsFirstTrade(reactFeed, first);
    broadcast(reactFeed, [second]);
    await waitFor(() => expect(aggregations.spokenIn('this minute', 'trades')).toBe('2 up'));
    const react = bothWorlds.shapeNow();
    unmount();

    const frameFeed = await listeningFeed();
    vanillaFrame.standAs(widenedColumnsHtml, orderingBoot.into, {feed: frameFeed});
    await feedIsSubscribed(frameFeed);
    broadcast(frameFeed, [first]);
    await waitFor(() => expect(vanillaFrame.cell('this minute', 'trades')).toHaveTextContent('1'));
    broadcast(frameFeed, [second]);
    await waitFor(() => expect(vanillaFrame.markOn('this minute', 'vwap')).toBe('up'));

    expect(bothWorlds.shapeNow()).toEqual(react);
  });
});
