import {render} from '@testing-library/react';
import {TestApp} from '@__test_support/TestApp';
import {appAddress} from '@__test_support/address';
import {outOfReadingOrder} from '@__test_support/reading-order';
import {chartPageAt, demoPage, demosAt, feedIsSubscribed, partsIndex} from '@pages/Demos/__test_support';
import {listeningFeed} from '@pages/Demos/__test_support/feed';
import {explanation} from '@pages/Demos/Recipe/__test_support';
import {chartsDesk} from '@pages/Demos/Charts/__test_support';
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

  test('should come after the size line, and before the opening and the live chart', async () => {
    const feed = await listeningFeed();
    render(<TestApp at={demosAt('charts')} feed={feed}/>);
    await feedIsSubscribed(feed);

    const index = await partsIndex.list();

    expect(outOfReadingOrder([await chartsDesk.size(), index, await chartsDesk.opening(),
      await chartsDesk.findChartList()])).toEqual([]);
  });

  test('should say on its tab that the five parts take about 33 minutes', async () => {
    const feed = await listeningFeed();
    render(<TestApp at={demosAt('charts')} feed={feed}/>);
    await feedIsSubscribed(feed);

    expect(await demoPage.findSays('Five parts, about 33 minutes.')).toBeInTheDocument();
  });

  test('should give the workspace its minutes, as 11 min', async () => {
    const feed = await listeningFeed();
    render(<TestApp at={demosAt('charts')} feed={feed}/>);
    await feedIsSubscribed(feed);

    const entry = partsIndex.entryOf(await partsIndex.find(), 'The workspace');

    expect(explanation.saying(entry, '11 min')).toBeInTheDocument();
  });

  test('should say under the buckets part what it is about', async () => {
    const feed = await listeningFeed();
    render(<TestApp at={demosAt('charts')} feed={feed}/>);
    await feedIsSubscribed(feed);

    const entry = partsIndex.entryOf(await partsIndex.find(), 'Group trades into buckets, and let the script set the numbers');

    expect(explanation.saying(entry, chartsBook.told[chartsBook.groupTradesIntoBuckets].says)).toBeInTheDocument();
  });
});
