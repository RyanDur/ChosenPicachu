import {render, screen, waitFor} from '@testing-library/react';
import {TestApp} from '@__test_support/TestApp';
import {tradeHistoryKeepsQuiet} from '@__test_support/server';
import {feedIsSubscribed} from '@pages/Demos/__test_support';
import {broadcast, hangUpEveryFeed, listeningFeed, tradeFrame} from '@pages/Demos/__test_support/feed';
import {Trading} from '@pages/Demos/Market/Trading';
import {aggregations} from '@pages/Demos/Tables/__test_support';
import {tableShape, vanillaFrame} from '../../Frame/__test_support';
import {WidenedColumnsTable} from '../WidenedColumnsTable';
import widenedColumnsHtml from '../WidenedColumnsTable/Vanilla/widened-columns-table.html?raw';
import {orderingBoot} from '../../Frame/Vanilla/ordering';

const theRegion = (): HTMLElement => screen.getByRole('region', {name: 'live aggregations'});

const theReactRegion = async (): Promise<{region: HTMLElement; unmount: () => void}> => {
  tradeHistoryKeepsQuiet();
  const {unmount} = render(<TestApp at="/"><Trading><WidenedColumnsTable/></Trading></TestApp>);
  return {region: await screen.findByRole('region', {name: 'live aggregations'}), unmount};
};

describe('the two worlds of part 9 deal the same table', () => {
  afterEach(() => {
    document.body.innerHTML = '';
    hangUpEveryFeed();
  });

  test('should stand the frame markup exactly as the react table renders', async () => {
    const {region, unmount} = await theReactRegion();
    const react = tableShape.read(region);
    unmount();

    vanillaFrame.standAs(widenedColumnsHtml, orderingBoot.into);

    expect(tableShape.read(theRegion())).toEqual(react);
  });

  test('should mark a ticked cell the same way in both worlds', async () => {
    const first = tradeFrame(100);
    const second = tradeFrame(101, 1700000001000);
    const reactFeed = await listeningFeed();
    const {unmount} = render(<TestApp at="/" feed={reactFeed}><Trading><WidenedColumnsTable/></Trading></TestApp>);
    await aggregations.afterItsFirstTrade(reactFeed, first);
    broadcast(reactFeed, [second]);
    await waitFor(() => expect(aggregations.spokenIn('this minute', 'trades')).toBe('2 up'));
    const react = tableShape.read(theRegion());
    unmount();

    const frameFeed = await listeningFeed();
    vanillaFrame.standAs(widenedColumnsHtml, orderingBoot.into, {feed: frameFeed});
    await feedIsSubscribed(frameFeed);
    broadcast(frameFeed, [first]);
    await waitFor(() => expect(vanillaFrame.cell('this minute', 'trades')).toHaveTextContent('1'));
    broadcast(frameFeed, [second]);
    await waitFor(() => expect(vanillaFrame.markOn('this minute', 'vwap')).toBe('up'));

    expect(tableShape.read(theRegion())).toEqual(react);
  });
});
