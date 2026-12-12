import {render} from '@testing-library/react';
import {TestApp} from '@__test_support/TestApp';
import {appAddress} from '@__test_support/address';
import {outOfReadingOrder} from '@__test_support/reading-order';
import {chartPageAt, demoPage, demosAt, feedIsSubscribed, partsIndex} from '@pages/Demos/__test_support';
import {listeningFeed} from '@pages/Demos/__test_support/feed';
import {explanation} from '@pages/Demos/Recipe/__test_support';
import {chartsDesk} from '@pages/Demos/Charts/__test_support';
import {chartKinds} from '@pages/Demos/Charts/chart-kinds';

describe('the charts parts list', () => {
  test('should list the nine parts in order', async () => {
    const feed = await listeningFeed();
    render(<TestApp at={demosAt('charts')} feed={feed}/>);
    await feedIsSubscribed(feed);

    const index = await partsIndex.find();

    expect(partsIndex.titlesIn(index)).toEqual(
      ['Draw the chart', 'Open a socket', 'Join the past to the present',
        'Group trades into buckets, and let the script set the numbers', 'The workspace', 'Price line', 'Candles', 'Pressure',
        'Pie']);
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

  test('should say on its tab that the nine parts take about 54 minutes', async () => {
    const feed = await listeningFeed();
    render(<TestApp at={demosAt('charts')} feed={feed}/>);
    await feedIsSubscribed(feed);

    expect(await demoPage.findSays('Nine parts, about 54 minutes.')).toBeInTheDocument();
  });

  test('should give the price line its minutes, as 5 min', async () => {
    const feed = await listeningFeed();
    render(<TestApp at={demosAt('charts')} feed={feed}/>);
    await feedIsSubscribed(feed);

    const entry = partsIndex.entryOf(await partsIndex.find(), 'Price line');

    expect(explanation.saying(entry, '5 min')).toBeInTheDocument();
  });

  test('should say under candles what its part is about', async () => {
    const feed = await listeningFeed();
    render(<TestApp at={demosAt('charts')} feed={feed}/>);
    await feedIsSubscribed(feed);

    const entry = partsIndex.entryOf(await partsIndex.find(), 'Candles');

    expect(explanation.saying(entry, chartKinds.told.candles.says)).toBeInTheDocument();
  });
});
