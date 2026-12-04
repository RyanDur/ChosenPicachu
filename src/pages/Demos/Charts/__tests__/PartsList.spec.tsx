import {render} from '@testing-library/react';
import {TestApp} from '@__test_support/TestApp';
import {appAddress} from '@__test_support/address';
import {outOfReadingOrder} from '@__test_support/reading-order';
import {chartPageAt, demoPage, demosAt, feedIsSubscribed, partsIndex} from '@pages/Demos/__test_support';
import {listeningFeed} from '@pages/Demos/__test_support/feed';
import {explanation} from '@pages/Demos/Recipe/__test_support';
import {chartPage, chartsDesk} from '@pages/Demos/Charts/__test_support';
import {chartKinds} from '@pages/Demos/Charts/chart-kinds';

describe('the charts parts list', () => {
  test('should list the seven parts in order, each a link to its page', async () => {
    const feed = await listeningFeed();
    render(<TestApp at={demosAt('charts')} feed={feed}/>);
    await feedIsSubscribed(feed);

    const index = await partsIndex.find();

    expect(chartPage.partsIn(index)).toEqual([
      ['Draw the chart', chartPageAt('draw-the-chart')],
      ['Open a socket', chartPageAt('open-a-socket')],
      ['Price line', chartPageAt('price')],
      ['Candles', chartPageAt('candles')],
      ['Pressure', chartPageAt('pressure')],
      ['Pie', chartPageAt('pie')],
      ['The workspace', chartPageAt('the-workspace')]
    ]);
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

  test('should say on its tab that the seven parts take about 37 minutes', async () => {
    const feed = await listeningFeed();
    render(<TestApp at={demosAt('charts')} feed={feed}/>);
    await feedIsSubscribed(feed);

    expect(await demoPage.findSays('Seven parts, about 37 minutes.')).toBeInTheDocument();
  });

  test('should give the price line its minutes, as 8 min', async () => {
    const feed = await listeningFeed();
    render(<TestApp at={demosAt('charts')} feed={feed}/>);
    await feedIsSubscribed(feed);

    const entry = partsIndex.entryOf(await partsIndex.find(), 'Price line');

    expect(explanation.saying(entry, '8 min')).toBeInTheDocument();
  });

  test('should say under candles what its part is about', async () => {
    const feed = await listeningFeed();
    render(<TestApp at={demosAt('charts')} feed={feed}/>);
    await feedIsSubscribed(feed);

    const entry = partsIndex.entryOf(await partsIndex.find(), 'Candles');

    expect(explanation.saying(entry, chartKinds.told.candles.says)).toBeInTheDocument();
  });
});
