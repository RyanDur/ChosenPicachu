import {render, waitFor} from '@testing-library/react';
import {TestApp} from '@__test_support/TestApp';
import {standInFeed, feedFrames} from '@components/market/__test_support';
import {LiveMarket} from '@pages/Demos/LiveMarket';
import {aggregations} from '@pages/Demos/Tables/__test_support';
import {worldShapes, vanillaFrame} from '../../frame/__test_support';
import {WidenedColumnsTable} from '../WidenedColumnsTable';
import widenedColumnsHtml from '../WidenedColumnsTable/vanilla/widened-columns-table.html?raw';
import {orderingBoot} from '../../frame/vanilla/ordering';

describe('the two worlds of part 9 deal the same table', () => {
  afterEach(() => {
    document.body.innerHTML = '';
    standInFeed.hangUpAll();
  });

  test('should stand the frame markup exactly as the react table renders', async () => {
    const {react, vanilla} = await worldShapes.of(<WidenedColumnsTable/>, widenedColumnsHtml, orderingBoot.into);

    expect(vanilla).toEqual(react);
  });

  test('should mark a ticked cell the same way in both worlds', async () => {
    const first = feedFrames.trade(100);
    const second = feedFrames.trade(101, 1700000001000);
    const reactFeed = await standInFeed.listens();
    const {unmount} = render(<TestApp at="/" feed={reactFeed}><LiveMarket><WidenedColumnsTable/></LiveMarket></TestApp>);
    await aggregations.afterItsFirstTrade(reactFeed, first);
    standInFeed.broadcast(reactFeed, [second]);
    await waitFor(() => expect(aggregations.spokenIn('this minute', 'trades')).toBe('2 up'));
    const react = worldShapes.now();
    unmount();

    const frameFeed = await standInFeed.listens();
    vanillaFrame.standAs(widenedColumnsHtml, orderingBoot.into, {feed: frameFeed});
    await standInFeed.waitsForASubscriber(frameFeed);
    standInFeed.broadcast(frameFeed, [first]);
    await waitFor(() => expect(vanillaFrame.cell('this minute', 'trades')).toHaveTextContent('1'));
    standInFeed.broadcast(frameFeed, [second]);
    await waitFor(() => expect(vanillaFrame.markOn('this minute', 'vwap')).toBe('up'));

    expect(worldShapes.now()).toEqual(react);
  });
});
