import {render} from '@testing-library/react';
import {TestApp} from '@__test_support/TestApp';
import {appAddress} from '@__test_support/address';
import {outOfReadingOrder} from '@__test_support/readingOrder';
import {chartPageAt, demoPage, demosAt, partsIndex} from '@pages/Demos/__test_support';
import {feedIsSubscribed, listeningFeed} from '@components/market/__test_support';
import {explanation} from '@pages/Demos/Recipe/__test_support';
import {chartDesk} from '../ChartDesk/__test_support/chartDesk';
import {chartDrawingPart} from '../ChartDrawingPart/__test_support/chartDrawingPart';
import {chartsBook} from '@pages/Demos/Charts';

describe('the charts parts list', () => {
  test('should list the five parts in order', async () => {
    const feed = await listeningFeed();
    render(<TestApp at={demosAt('charts')} feed={feed}/>);
    await feedIsSubscribed(feed);

    const index = await partsIndex.find();

    expect(partsIndex.titlesIn(index)).toEqual(
      ['Draw the chart', 'Open a socket', 'Join the past to the present',
        'Group trades into buckets, and let the script set the numbers', 'The workspace']);
  });

  test('should take the reader to the open a socket part', async () => {
    const feed = await listeningFeed();
    render(<TestApp at={demosAt('charts')} feed={feed}/>);
    await feedIsSubscribed(feed);

    await partsIndex.follow('Open a socket');

    expect(await demoPage.findTitle('Open a socket')).toBeVisible();
    expect(await appAddress.movedOnFrom(demosAt('charts'))).toBe(chartPageAt('open-a-socket'));
  });

  test('should come after the size line, and before the opening', async () => {
    const feed = await listeningFeed();
    render(<TestApp at={demosAt('charts')} feed={feed}/>);
    await feedIsSubscribed(feed);

    const index = await partsIndex.list();

    expect(outOfReadingOrder([await chartDesk.size(), index, await chartDrawingPart.opening()])).toEqual([]);
  });

  test('should count its five parts alone on its tab, with no time', async () => {
    const feed = await listeningFeed();
    render(<TestApp at={demosAt('charts')} feed={feed}/>);
    await feedIsSubscribed(feed);

    expect(await demoPage.findSays('Five parts')).toBeInTheDocument();
  });

  test('should give the workspace its name, with no time beside it', async () => {
    const feed = await listeningFeed();
    render(<TestApp at={demosAt('charts')} feed={feed}/>);
    await feedIsSubscribed(feed);

    const entry = partsIndex.entryOf(await partsIndex.find(), 'The workspace');

    expect(entry).toHaveTextContent(/^The workspace/);
    expect(entry).not.toHaveTextContent(/\d+ min/);
  });

  test('should say under the buckets part what it is about', async () => {
    const feed = await listeningFeed();
    render(<TestApp at={demosAt('charts')} feed={feed}/>);
    await feedIsSubscribed(feed);

    const entry = partsIndex.entryOf(await partsIndex.find(), 'Group trades into buckets, and let the script set the numbers');

    expect(explanation.saying(entry, chartsBook.told[chartsBook.groupTradesIntoBuckets].says)).toBeInTheDocument();
  });
});
