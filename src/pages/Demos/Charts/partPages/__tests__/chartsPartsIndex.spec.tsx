import {render} from '@testing-library/react';
import {TestApp} from '@__test_support/TestApp';
import {appAddress} from '@__test_support/appAddress';
import {readingOrder} from '@__test_support/readingOrder';
import {chartPageAt, demosPage, demosAt} from '@pages/Demos/__test_support';
import {partsPanel} from '@pages/Demos/PartsLayout/PartsPanel/__test_support/partsPanel';
import {standInFeed} from '@components/market/__test_support';
import {explanation} from '@pages/Demos/tutorial/__test_support';
import {chartDesk} from '../../ChartDesk/__test_support/chartDesk';
import {chartDrawingPart} from '../../chartDrawingPart/__test_support/chartDrawingPart';
import {chartsBook} from '@pages/Demos/Charts/partPages';

describe('the charts parts list', () => {
  test('should list the five parts in order', async () => {
    const feed = await standInFeed.listens();
    render(<TestApp at={demosAt('charts')} feed={feed}/>);
    await standInFeed.waitsForASubscriber(feed);

    const panel = await partsPanel.find();

    expect(partsPanel.titlesIn(panel)).toEqual(
      ['Draw the chart', 'Open a socket', 'Join the past to the present',
        'Group trades into buckets, and let the script set the numbers', 'The workspace']);
  });

  test('should take the reader to the open a socket part', async () => {
    const feed = await standInFeed.listens();
    render(<TestApp at={demosAt('charts')} feed={feed}/>);
    await standInFeed.waitsForASubscriber(feed);

    await partsPanel.follow('Open a socket');

    expect(await demosPage.findTitle('Open a socket')).toBeVisible();
    expect(await appAddress.movedOnFrom(demosAt('charts'))).toBe(chartPageAt('open-a-socket'));
  });

  test('should come after the size line, and before the opening', async () => {
    const feed = await standInFeed.listens();
    render(<TestApp at={demosAt('charts')} feed={feed}/>);
    await standInFeed.waitsForASubscriber(feed);

    const panel = await partsPanel.list();

    expect(readingOrder.breaks([await chartDesk.size(), panel, await chartDrawingPart.opening()])).toEqual([]);
  });

  test('should count its five parts alone on its tab, with no time', async () => {
    const feed = await standInFeed.listens();
    render(<TestApp at={demosAt('charts')} feed={feed}/>);
    await standInFeed.waitsForASubscriber(feed);

    expect(await demosPage.findSays('Five parts')).toBeInTheDocument();
  });

  test('should give the workspace its name, with no time beside it', async () => {
    const feed = await standInFeed.listens();
    render(<TestApp at={demosAt('charts')} feed={feed}/>);
    await standInFeed.waitsForASubscriber(feed);

    const entry = partsPanel.entryOf(await partsPanel.find(), 'The workspace');

    expect(entry).toHaveTextContent(/^The workspace/);
    expect(entry).not.toHaveTextContent(/\d+ min/);
  });

  test('should say under the buckets part what it is about', async () => {
    const feed = await standInFeed.listens();
    render(<TestApp at={demosAt('charts')} feed={feed}/>);
    await standInFeed.waitsForASubscriber(feed);

    const entry = partsPanel.entryOf(await partsPanel.find(), 'Group trades into buckets, and let the script set the numbers');

    expect(explanation.saying(entry, chartsBook.overviews[chartsBook.groupTradesIntoBuckets].says)).toBeInTheDocument();
  });
});
