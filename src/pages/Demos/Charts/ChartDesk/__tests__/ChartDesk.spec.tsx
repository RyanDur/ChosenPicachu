import {TestApp} from '@__test_support/TestApp';
import {chartPageAt, demosPage, demosAt} from '@pages/Demos/__test_support';
import {partsPanel} from '@pages/Demos/PartsLayout/PartsPanel/__test_support/partsPanel';
import {demoTabs} from '@pages/Demos/DemoTabs/__test_support/demoTabs';
import {standInFeed, feedFrames} from '@components/market/__test_support';
import {render, waitFor} from '@testing-library/react';
import {chartDial} from '../../ChartPartSection/ChartDial/__test_support/chartDial';
import {chartDesk} from '../__test_support/chartDesk';
import {workspacePart} from '../../workspacePart/__test_support/workspacePart';
import {format} from 'date-fns';
import {standInTradeHistory} from '@__test_support/standInTradeHistory';
import {blurFocusOnMoves} from '@__test_support/blurFocusOnMoves';
import {appAddress} from '@__test_support/appAddress';
import {readingOrder} from '@__test_support/readingOrder';

describe('a list of charts', () => {
  test('the trader starts with one chart', async () => {
    const feed = await standInFeed.listens();

    render(<TestApp at={chartPageAt('the-workspace')} feed={feed}/>);
    await standInFeed.waitsForASubscriber(feed);

    expect(await chartDesk.findChart('Price line')).toBeVisible();
    expect(chartDesk.missingChart('Candles')).not.toBeInTheDocument();
  });

  test('an address with a name the page doesn’t know and a repeat seats each chart it knows once', async () => {
    const feed = await standInFeed.listens();

    render(<TestApp at={chartPageAt('the-workspace', '?demos-charts=pie,bogus,pie,candles:day')} feed={feed}/>);
    await standInFeed.waitsForASubscriber(feed);

    expect((await chartDesk.findDoorways()).map(doorway => doorway.textContent))
      .toEqual(['Draw the pie in part 1', 'Draw the candles in part 1']);
  });

  test('an address with a name the page doesn’t know and a repeat says what the page left out', async () => {
    const feed = await standInFeed.listens();

    render(<TestApp at={chartPageAt('the-workspace', '?demos-charts=pie,bogus,pie,candles:day')} feed={feed}/>);
    await standInFeed.waitsForASubscriber(feed);

    expect(await workspacePart.lineLabeled('What the page left out:'))
      .toHaveTextContent(/^What the page left out: “bogus” isn’t a chart\. Pie was already on the desk\.$/);
  });

  test('what the page left out is read after the charts', async () => {
    const feed = await standInFeed.listens();

    render(<TestApp at={chartPageAt('the-workspace', '?demos-charts=pie,bogus')} feed={feed}/>);
    await standInFeed.waitsForASubscriber(feed);

    const told = await workspacePart.lineLabeled('What the page left out:');
    expect(readingOrder.breaks([await chartDesk.findChartList(), told])).toEqual([]);
  });

  test('an address naming no chart the page knows says the price line stands in', async () => {
    const feed = await standInFeed.listens();

    render(<TestApp at={chartPageAt('the-workspace', '?demos-charts=bogus')} feed={feed}/>);
    await standInFeed.waitsForASubscriber(feed);

    expect(await workspacePart.lineLabeled('What the page left out:'))
      .toHaveTextContent(/^What the page left out: “bogus” isn’t a chart\. No chart was left, so the page shows the price line\.$/);
  });

  test('an address with a period the chart doesn’t have says the chart shows the hour', async () => {
    const feed = await standInFeed.listens();

    render(<TestApp at={chartPageAt('the-workspace', '?demos-charts=candles:decade')} feed={feed}/>);
    await standInFeed.waitsForASubscriber(feed);

    expect(await workspacePart.lineLabeled('What the page left out:'))
      .toHaveTextContent(/^What the page left out: Candles has no “decade” period, so it shows the hour\.$/);
  });

  test('an address giving a period to a chart that has none says it has no periods', async () => {
    const feed = await standInFeed.listens();

    render(<TestApp at={chartPageAt('the-workspace', '?demos-charts=pie:day')} feed={feed}/>);
    await standInFeed.waitsForASubscriber(feed);

    expect(await workspacePart.lineLabeled('What the page left out:')).toHaveTextContent(/^What the page left out: Pie has no periods\.$/);
  });

  test('an address naming each chart once says nothing was left out', async () => {
    const feed = await standInFeed.listens();

    render(<TestApp at={chartPageAt('the-workspace', '?demos-charts=pie,candles:day')} feed={feed}/>);
    await standInFeed.waitsForASubscriber(feed);
    await chartDesk.findDoorways();

    expect(chartDesk.leftOutShown()).not.toBeInTheDocument();
  });

  test('the trader can add a chart, and it goes to the front of the list', async () => {
    const feed = await standInFeed.listens();

    render(<TestApp at={chartPageAt('the-workspace')} feed={feed}/>);
    await standInFeed.waitsForASubscriber(feed);
    await chartDesk.findChart('Price line');

    await chartDesk.addChart('Candles');

    const candles = await chartDesk.findChart('Candles');
    const price = chartDesk.chart('Price line');
    expect(candles.compareDocumentPosition(price)).toBe(Node.DOCUMENT_POSITION_FOLLOWING);
  });

  test('each chart card names itself in the heading outline, under the desk', async () => {
    const feed = await standInFeed.listens();

    render(<TestApp at={chartPageAt('the-workspace', '?demos-charts=price,candles,pressure,pie')} feed={feed}/>);
    await standInFeed.waitsForASubscriber(feed);

    expect(chartDesk.titleIn(await chartDesk.findChart('Candles'), 'Candles', 4)).toBeInTheDocument();
    expect(chartDesk.titleIn(chartDesk.chart('Price line'), 'Price line', 4)).toBeInTheDocument();
    expect(chartDesk.titleIn(chartDesk.chart('Pressure'), 'Pressure', 4)).toBeInTheDocument();
    expect(chartDesk.titleIn(chartDesk.chart('Pie'), 'Pie', 4)).toBeInTheDocument();
  });

  test('the trader can remove a chart', async () => {
    const feed = await standInFeed.listens();

    render(<TestApp at={chartPageAt('the-workspace', '?demos-charts=price,candles')} feed={feed}/>);
    await standInFeed.waitsForASubscriber(feed);
    await chartDesk.findChart('Price line');

    await chartDesk.removeFirst();

    expect(chartDesk.missingChart('Price line')).not.toBeInTheDocument();
    expect(await chartDesk.findChart('Candles')).toBeVisible();
    expect(chartDesk.deskReport()).toHaveTextContent('Price line removed');
  });

  test('the last chart can be neither removed nor moved', async () => {
    const feed = await standInFeed.listens();

    render(<TestApp at={chartPageAt('the-workspace')} feed={feed}/>);
    await standInFeed.waitsForASubscriber(feed);
    await chartDesk.findChart('Price line');

    expect(chartDesk.removeOnOffer()).not.toBeInTheDocument();
    expect(chartDesk.gripOnOffer()).not.toBeInTheDocument();
  });

  test('a chart walked by keyboard takes the focus with it', async () => {
    blurFocusOnMoves();
    const feed = await standInFeed.listens();

    render(<TestApp at={chartPageAt('the-workspace', '?demos-charts=price,candles')} feed={feed}/>);
    await standInFeed.waitsForASubscriber(feed);
    await chartDesk.findChart('Price line');

    await chartDesk.keys('Price line', 'ArrowDown');

    const candles = chartDesk.chart('Candles');
    expect(candles.compareDocumentPosition(chartDesk.chart('Price line')))
      .toBe(Node.DOCUMENT_POSITION_FOLLOWING);
    expect(chartDesk.doorway('Price line')).toHaveFocus();
  });

  test('ArrowUp moves a chart up one place and focus stays on it', async () => {
    blurFocusOnMoves();
    const feed = await standInFeed.listens();

    render(<TestApp at={chartPageAt('the-workspace', '?demos-charts=price,candles')} feed={feed}/>);
    await standInFeed.waitsForASubscriber(feed);
    await chartDesk.findChart('Price line');

    await chartDesk.keys('Candles', 'ArrowUp');

    const candles = chartDesk.chart('Candles');
    expect(candles.compareDocumentPosition(chartDesk.chart('Price line')))
      .toBe(Node.DOCUMENT_POSITION_FOLLOWING);
    expect(chartDesk.doorway('Candles')).toHaveFocus();
  });

  test('a chart keeps the period chosen for it when the charts are reordered', async () => {
    const feed = await standInFeed.listens();

    render(<TestApp at={chartPageAt('the-workspace', '?demos-charts=price,candles')} feed={feed}/>);
    await standInFeed.waitsForASubscriber(feed);
    await chartDesk.findChart('Price line');
    await chartDesk.choosePeriod('price', 'day');
    await chartDesk.findPeriodShown('price', 'day');

    await chartDesk.keys('Price line', 'ArrowDown');

    expect(await chartDesk.findPeriodShown('price', 'day')).toBeInTheDocument();
    expect(demosPage.urlSearch()).toHaveTextContent(/^\?demos-charts=candles,price:day$/);
  });

  test('Back after an add should show the desk as it was', async () => {
    const feed = await standInFeed.listens();
    render(<TestApp cameFrom="/" at={chartPageAt('the-workspace', '?demos-charts=candles,price')} feed={feed}/>);
    await standInFeed.waitsForASubscriber(feed);
    await chartDesk.addChart('Pie');
    await chartDesk.findChart('Pie');

    await appAddress.back();

    await waitFor(() => expect(chartDesk.doorwaysInOrder())
      .toEqual(['Draw the candles in part 1', 'Draw the price line in part 1']));
  });

  test('a chosen period should leave the earlier desk for Back', async () => {
    const feed = await standInFeed.listens();
    render(<TestApp cameFrom="/" at={chartPageAt('the-workspace')} feed={feed}/>);
    await standInFeed.waitsForASubscriber(feed);
    await chartDesk.choosePeriod('price', 'week');
    await chartDesk.findPeriodShown('price', 'week');

    await appAddress.back();

    expect(await chartDesk.findPeriodShown('price', 'hour')).toBeVisible();
  });

  test('a chart walked by keyboard says where it landed', async () => {
    const feed = await standInFeed.listens();

    render(<TestApp at={chartPageAt('the-workspace', '?demos-charts=price,candles')} feed={feed}/>);
    await standInFeed.waitsForASubscriber(feed);
    await chartDesk.findChart('Price line');

    await chartDesk.keys('Price line', 'ArrowDown');

    expect(chartDesk.deskReport()).toHaveTextContent('Price line moved to 2 of 2');
  });

  test('the delete key removes a chart', async () => {
    const feed = await standInFeed.listens();

    render(<TestApp at={chartPageAt('the-workspace', '?demos-charts=price,candles')} feed={feed}/>);
    await standInFeed.waitsForASubscriber(feed);
    await chartDesk.findChart('Price line');

    await chartDesk.keys('Price line', 'Delete');

    expect(chartDesk.missingChart('Price line')).not.toBeInTheDocument();
    expect(chartDesk.deskReport()).toHaveTextContent('Price line removed');
  });

  test('the backspace key removes a chart', async () => {
    const feed = await standInFeed.listens();

    render(<TestApp at={chartPageAt('the-workspace', '?demos-charts=price,candles')} feed={feed}/>);
    await standInFeed.waitsForASubscriber(feed);
    await chartDesk.findChart('Price line');

    await chartDesk.keys('Price line', 'Backspace');

    expect(chartDesk.missingChart('Price line')).not.toBeInTheDocument();
    expect(chartDesk.deskReport()).toHaveTextContent('Price line removed');
  });

  test('the chart that takes the seat of a chart deleted by its key takes the focus', async () => {
    const feed = await standInFeed.listens();

    render(<TestApp at={chartPageAt('the-workspace', '?demos-charts=price,candles')} feed={feed}/>);
    await standInFeed.waitsForASubscriber(feed);
    await chartDesk.findChart('Price line');

    await chartDesk.keys('Price line', 'Delete');

    expect(chartDesk.doorway('Candles')).toHaveFocus();
  });

  test('the chart that takes the seat of a chart removed by its button takes the focus', async () => {
    const feed = await standInFeed.listens();

    render(<TestApp at={chartPageAt('the-workspace', '?demos-charts=price,candles')} feed={feed}/>);
    await standInFeed.waitsForASubscriber(feed);
    await chartDesk.findChart('Price line');

    await chartDesk.removeFirst();

    expect(chartDesk.doorway('Candles')).toHaveFocus();
  });

  test('the chart after a deleted middle chart takes the focus', async () => {
    const feed = await standInFeed.listens();

    render(<TestApp at={chartPageAt('the-workspace', '?demos-charts=price,candles,pie')} feed={feed}/>);
    await standInFeed.waitsForASubscriber(feed);
    await chartDesk.findChart('Candles');

    await chartDesk.keys('Candles', 'Delete');

    expect(chartDesk.doorway('Pie')).toHaveFocus();
  });

  test('the chart that is now last takes the focus when the last chart is deleted', async () => {
    const feed = await standInFeed.listens();

    render(<TestApp at={chartPageAt('the-workspace', '?demos-charts=price,candles')} feed={feed}/>);
    await standInFeed.waitsForASubscriber(feed);
    await chartDesk.findChart('Candles');

    await chartDesk.keys('Candles', 'Delete');

    expect(chartDesk.doorway('Price line')).toHaveFocus();
  });

  test('a chart moved after a removal keeps the focus the trader gave it', async () => {
    const feed = await standInFeed.listens();
    render(<TestApp at={chartPageAt('the-workspace', '?demos-charts=price,candles,pie')} feed={feed}/>);
    await standInFeed.waitsForASubscriber(feed);
    await chartDesk.findChart('Price line');
    await chartDesk.keys('Price line', 'Delete');

    await chartDesk.keys('Pie', 'ArrowUp');

    await waitFor(() => expect(chartDesk.deskReport()).toHaveTextContent('Pie moved to 1 of 2'));
    expect(chartDesk.doorway('Pie')).toHaveFocus();
  });

  test('the delete key leaves the last chart standing', async () => {
    const feed = await standInFeed.listens();

    render(<TestApp at={chartPageAt('the-workspace', '?demos-charts=candles')} feed={feed}/>);
    await standInFeed.waitsForASubscriber(feed);
    await chartDesk.findChart('Candles');

    await chartDesk.keys('Candles', 'Delete');

    expect(chartDesk.chart('Candles')).toBeVisible();
  });

  test("a finger pressed on a chart's grip readies the chart to be moved, and lifted leaves it at rest", async () => {
    const feed = await standInFeed.listens();
    render(<TestApp at={chartPageAt('the-workspace', '?demos-charts=price,candles')} feed={feed}/>);
    await standInFeed.waitsForASubscriber(feed);
    await chartDesk.findChart('Price line');
    const finger = chartDesk.fingerOn('Price line');

    await finger.press();
    expect(chartDesk.place('Price line')).toHaveAttribute('draggable', 'true');

    await finger.lift();
    expect(chartDesk.place('Price line')).not.toHaveAttribute('draggable', 'true');
  });

  test('a chart is a doorway to the first part, building that chart', async () => {
    const feed = await standInFeed.listens();

    render(<TestApp at={chartPageAt('the-workspace')} feed={feed}/>);
    await standInFeed.waitsForASubscriber(feed);
    await chartDesk.findChart('Price line');

    await chartDesk.open('Price line');

    expect(await demosPage.findTitle('Draw the chart')).toBeVisible();
    expect(await chartDial.chosen()).toHaveAccessibleName('the price line');
  });

  test('enter on a chart opens the first part, building that chart', async () => {
    const feed = await standInFeed.listens();

    render(<TestApp at={chartPageAt('the-workspace', '?demos-charts=candles')} feed={feed}/>);
    await standInFeed.waitsForASubscriber(feed);
    await chartDesk.findChart('Candles');

    await chartDesk.keys('Candles', 'Enter');

    expect(await demosPage.findTitle('Draw the chart')).toBeVisible();
    expect(await chartDial.chosen()).toHaveAccessibleName('candles');
  });

  test('the trader can add the pressure chart', async () => {
    const feed = await standInFeed.listens();

    render(<TestApp at={chartPageAt('the-workspace')} feed={feed}/>);
    await standInFeed.waitsForASubscriber(feed);
    await chartDesk.findChart('Price line');

    await chartDesk.addChart('Pressure');

    expect(await chartDesk.findChart('Pressure')).toBeVisible();
  });

  test('the pressure chart is a doorway to the first part, building the pressure', async () => {
    const feed = await standInFeed.listens();

    render(<TestApp at={chartPageAt('the-workspace', '?demos-charts=pressure')} feed={feed}/>);
    await standInFeed.waitsForASubscriber(feed);
    await chartDesk.findChart('Pressure');

    await chartDesk.open('Pressure');

    expect(await demosPage.findTitle('Draw the chart')).toBeVisible();
    expect(await chartDial.chosen()).toHaveAccessibleName('pressure');
  });

  test('the charts travel in the url, one of each kind', async () => {
    const feed = await standInFeed.listens();

    render(<TestApp at={chartPageAt('the-workspace', '?demos-charts=candles,price,price')} feed={feed}/>);
    await standInFeed.waitsForASubscriber(feed);

    expect(await chartDesk.findChart('Candles')).toBeVisible();
    expect(chartDesk.chartsNamed('Price line')).toHaveLength(1);
  });

  test('the add menu offers only what the desk lacks', async () => {
    const feed = await standInFeed.listens();

    render(<TestApp at={chartPageAt('the-workspace', '?demos-charts=price,candles,pressure')} feed={feed}/>);
    await standInFeed.waitsForASubscriber(feed);
    await chartDesk.findChart('Price line');

    expect(await chartDesk.offered()).toEqual(['Pie']);
  });

  test('the last chart added should take the focus, since the add button leaves with it', async () => {
    const feed = await standInFeed.listens();

    render(<TestApp at={chartPageAt('the-workspace', '?demos-charts=price,candles,pressure')} feed={feed}/>);
    await standInFeed.waitsForASubscriber(feed);
    await chartDesk.findChart('Price line');

    await chartDesk.addChart('Pie');

    expect(chartDesk.doorway('Pie')).toHaveFocus();
  });

  test('a full desk offers no add menu', async () => {
    const feed = await standInFeed.listens();

    render(<TestApp at={chartPageAt('the-workspace', '?demos-charts=price,candles,pressure')} feed={feed}/>);
    await standInFeed.waitsForASubscriber(feed);
    await chartDesk.findChart('Price line');

    await chartDesk.addChart('Pie');

    await chartDesk.findChart('Pie');
    expect(chartDesk.addMenu()).not.toBeInTheDocument();
  });

  test('a pie added after trades arrive starts with their shares', async () => {
    const feed = await standInFeed.listens();

    render(<TestApp at={chartPageAt('the-workspace')} feed={feed}/>);
    await chartDesk.feedIsLive(feed);
    standInFeed.broadcast(feed, [feedFrames.trade(50000, 1700000000000, '0.01', 'bought'), feedFrames.trade(50001, 1700000000500, '0.03', 'sold')]);
    await chartDesk.findOnPriceCard('$50,001.00');

    await chartDesk.addChart('Pie');

    const legend = await chartDesk.findPieLegend();
    expect(legend).toHaveTextContent('25% bought');
    expect(legend).toHaveTextContent('75% sold');
  });

  test('a report goes quiet when Back takes the desk away from it, and Forward does not bring it back', async () => {
    const feed = await standInFeed.listens();
    render(<TestApp cameFrom="/" at={chartPageAt('the-workspace')} feed={feed}/>);
    await standInFeed.waitsForASubscriber(feed);
    await chartDesk.findChart('Price line');
    await chartDesk.addChart('Pie');
    await chartDesk.findChart('Pie');
    await appAddress.back();
    await waitFor(() => expect(chartDesk.deskReport()).toBeEmptyDOMElement());

    await appAddress.forward();

    await chartDesk.findChart('Pie');
    expect(chartDesk.deskReport()).toBeEmptyDOMElement();
  });

  test('a report goes quiet for good, so going Back twice to the desk it was made on does not bring it back', async () => {
    const feed = await standInFeed.listens();
    render(<TestApp cameFrom="/" at={chartPageAt('the-workspace', '?demos-charts=candles,price')} feed={feed}/>);
    await standInFeed.waitsForASubscriber(feed);
    await chartDesk.findChart('Candles');
    await chartDesk.addChart('Pie');
    await chartDesk.findChart('Pie');
    await chartDesk.removeFirst();
    await waitFor(() => expect(chartDesk.deskReport()).toHaveTextContent('Pie removed'));
    await appAddress.back();
    await chartDesk.findChart('Pie');

    await appAddress.back();

    await waitFor(() => expect(appAddress.search()).toHaveTextContent(/^\?demos-charts=candles,price$/));
    expect(chartDesk.deskReport()).toBeEmptyDOMElement();
  });

  test('a period choice says nothing in the desk report', async () => {
    const feed = await standInFeed.listens();
    render(<TestApp at={chartPageAt('the-workspace')} feed={feed}/>);
    await standInFeed.waitsForASubscriber(feed);
    await chartDesk.findChart('Price line');
    await chartDesk.addChart('Pie');
    await chartDesk.findChart('Pie');

    await chartDesk.choosePeriod('price', 'day');

    await chartDesk.findPeriodShown('price', 'day');
    expect(chartDesk.deskReport()).toBeEmptyDOMElement();
  });

  test('an added chart says so', async () => {
    const feed = await standInFeed.listens();

    render(<TestApp at={chartPageAt('the-workspace')} feed={feed}/>);
    await standInFeed.waitsForASubscriber(feed);
    await chartDesk.findChart('Price line');

    await chartDesk.addChart('Pie');

    await chartDesk.findChart('Pie');
    expect(chartDesk.deskReport()).toHaveTextContent('Pie added');
  });

});

describe('live trades', () => {
  test('the user watches the latest trades stream in, newest last, measured from the first minute’s close', async () => {
    const feed = await standInFeed.listens();

    render(<TestApp at={chartPageAt('the-workspace')} feed={feed}/>);

    await chartDesk.feedIsLive(feed);
    standInFeed.broadcast(feed, [
      feedFrames.trade(50000),
      feedFrames.trade(50001, 1700000000500),
      ...[50002, 50003, 50004, 50005].map(price => feedFrames.trade(price, 1700000060000))
    ]);
    expect(await chartDesk.findOnPriceCard('$50,005.00')).toBeVisible();
    expect(chartDesk.onPriceCard('+$4.00')).toBeVisible();
  });

  test('trades gathered before the user opens the workspace are already waiting', async () => {
    const feed = await standInFeed.listens();

    render(<TestApp at={demosAt('accordions')} feed={feed}/>);

    await standInFeed.waitsForASubscriber(feed);
    standInFeed.broadcast(feed, [feedFrames.trade(50001)]);
    await demoTabs.open('Charts');
    await partsPanel.follow('The workspace');
    expect(await chartDesk.findOnPriceCard('$50,001.00')).toBeVisible();
  });

  test('leaving the charts tab and returning to the workspace keeps the stream alive', async () => {
    const feed = await standInFeed.listens();

    render(<TestApp at={chartPageAt('the-workspace')} feed={feed}/>);

    await chartDesk.feedIsLive(feed);
    standInFeed.broadcast(feed, [feedFrames.trade(50001)]);
    expect(await chartDesk.findOnPriceCard('$50,001.00')).toBeVisible();
    const opened = feed.connections();
    await demoTabs.open('Accordions');
    await demoTabs.open('Charts');
    await partsPanel.follow('The workspace');
    expect(await chartDesk.findOnPriceCard('$50,001.00')).toBeVisible();
    expect(feed.connections()).toBe(opened);
  });

  test('a connected feed tells the user the stream is live', async () => {
    const feed = await standInFeed.listens();

    render(<TestApp at={chartPageAt('the-workspace')} feed={feed}/>);
    await standInFeed.waitsForASubscriber(feed);

    await waitFor(() => expect(chartDesk.feedStatus()).toHaveTextContent(/^live$/));
  });

  test('frames that are not trades never reach the user', async () => {
    const feed = await standInFeed.listens();

    render(<TestApp at={chartPageAt('the-workspace')} feed={feed}/>);

    await chartDesk.feedIsLive(feed);
    standInFeed.broadcast(feed, ['not even json', feedFrames.ticker(99999), feedFrames.trade(50001)]);
    expect(await chartDesk.findOnPriceCard('$50,001.00')).toBeVisible();
    expect(chartDesk.onPriceCard('+$0.00')).toBeVisible();
  });

  test('a refused feed tells the user the stream is unavailable', async () => {
    const feed = await standInFeed.refuses();

    render(<TestApp at={chartPageAt('the-workspace')} feed={feed}/>);

    await waitFor(() =>
      expect(chartDesk.feedStatus()).toHaveTextContent('live feed unavailable'));
    expect(chartDesk.trouble('the live feed refused the handshake')).toBeInTheDocument();
  });

  test('a trade history that cannot be loaded tells the user', async () => {
    standInTradeHistory.refuses();
    const feed = await standInFeed.listens();

    render(<TestApp at={chartPageAt('the-workspace')} feed={feed}/>);

    expect(await chartDesk.findTrouble('the trade history is having trouble')).toBeInTheDocument();
  });

  test('the user sees the price trend drawn from every recent minute', async () => {
    const feed = await standInFeed.listens();

    render(<TestApp at={chartPageAt('the-workspace')} feed={feed}/>);

    await chartDesk.feedIsLive(feed);
    standInFeed.broadcast(feed, [50001, 50002, 50003, 50004, 50005]
      .map((price, minute) => feedFrames.trade(price, 1700000000000 + minute * 60000)));
    await waitFor(() => expect(chartDesk.drawnPoints()).toBe(5));
  });

  test('the charts explain what they show', async () => {
    const feed = await standInFeed.listens();

    render(<TestApp at={chartPageAt('the-workspace', '?demos-charts=price,candles')} feed={feed}/>);
    await standInFeed.waitsForASubscriber(feed);

    await chartDesk.findChart('Candles');
    const price = chartDesk.explanationOf('Price line');
    const candles = chartDesk.explanationOf('Candles');
    expect(price).not.toBeVisible();
    expect(candles).not.toBeVisible();

    await chartDesk.explain('Price line');
    await chartDesk.explain('Candles');

    expect(price).toBeVisible();
    expect(candles).toBeVisible();
  });

  test('the trades in a minute become one candle', async () => {
    const feed = await standInFeed.listens();
    const bucketStart = 1700000000000;

    render(<TestApp at={chartPageAt('the-workspace', '?demos-charts=candles')} feed={feed}/>);

    await chartDesk.feedIsLive(feed);
    standInFeed.broadcast(feed, [
      feedFrames.trade(50001, bucketStart, '0.01'),
      feedFrames.trade(50003, bucketStart + 1000, '0.02'),
      feedFrames.trade(50002, bucketStart + 2000, '0.01'),
      feedFrames.trade(50004, bucketStart + 60000, '0.03'),
      feedFrames.trade(50000, bucketStart + 61000, '0.01')
    ]);
    await waitFor(() => expect(chartDesk.drawnCandles()).toBe(2));
  });

  test('the chart tells the user its price and time range', async () => {
    const feed = await standInFeed.listens();
    const tenMinutes = 600000;
    const firstTradedAt = Math.ceil(1700000000000 / tenMinutes) * tenMinutes;

    render(<TestApp at={chartPageAt('the-workspace')} feed={feed}/>);

    await chartDesk.feedIsLive(feed);
    standInFeed.broadcast(feed, [50001, 50002, 50003, 50004, 50005]
      .map((price, index) => feedFrames.trade(price, firstTradedAt + index * tenMinutes)));
    expect(await chartDesk.findOnPriceCard('$50,005')).toBeVisible();
    expect(chartDesk.onPriceCard('$50,003')).toBeVisible();
    expect(chartDesk.onPriceCard('$50,001')).toBeVisible();
    expect(chartDesk.onPriceCard('5 candles · 1m each')).toBeVisible();
    const ticks = chartDesk.priceTicks();
    expect(ticks.map(tick => tick.textContent))
      .toEqual([0, 1, 2, 3, 4].map(step => format(firstTradedAt + step * tenMinutes, 'HH:mm')));
  });

  test('a feed that dies mid-stream tells the user, keeping the last trades', async () => {
    const feed = await standInFeed.listens();

    render(<TestApp at={chartPageAt('the-workspace')} feed={feed}/>);

    await chartDesk.feedIsLive(feed);
    standInFeed.broadcast(feed, [feedFrames.trade(50001)]);
    expect(await chartDesk.findOnPriceCard('$50,001.00')).toBeVisible();
    standInFeed.hangUp(feed);
    await waitFor(() =>
      expect(chartDesk.feedStatus()).toHaveTextContent('live feed unavailable'));
    expect(chartDesk.onPriceCard('$50,001.00')).toBeVisible();
    expect(chartDesk.trouble('the live feed hung up mid-stream')).toBeInTheDocument();
  });

  test('a trade whose price is not a number never reaches the user', async () => {
    const feed = await standInFeed.listens();

    render(<TestApp at={chartPageAt('the-workspace')} feed={feed}/>);

    await chartDesk.feedIsLive(feed);
    standInFeed.broadcast(feed, [feedFrames.tradeWith({price: 'not a number', id: 900042}), feedFrames.trade(50001)]);
    expect(await chartDesk.findOnPriceCard('$50,001.00')).toBeVisible();
    expect(chartDesk.onPriceCard('+$0.00')).toBeVisible();
  });

  test('leaving the page closes the socket', async () => {
    const feed = await standInFeed.listens();

    const {unmount} = render(<TestApp at={chartPageAt('the-workspace')} feed={feed}/>);

    await chartDesk.feedIsLive(feed);
    await waitFor(() => expect(feed.clients.size).toBe(1));
    unmount();
    await waitFor(() => expect(feed.clients.size).toBe(0));
  });
});

describe('the charts’ headings', () => {
  test('should title the workspace’s desk as an exhibit', async () => {
    const feed = await standInFeed.listens();
    render(<TestApp at={chartPageAt('the-workspace', '?demos-charts=price,candles')} feed={feed}/>);
    await standInFeed.waitsForASubscriber(feed);

    expect(await chartDesk.findTitle('A desk of charts, kept in the address', 3)).toBeInTheDocument();
  });

  test('should say Bitcoin, live: every BTC-USD trade on Coinbase on the desk', async () => {
    const feed = await standInFeed.listens();
    render(<TestApp at={chartPageAt('the-workspace', '?demos-charts=price')} feed={feed}/>);
    await standInFeed.waitsForASubscriber(feed);

    expect(chartDesk.saidIn(await chartDesk.found(), 'Bitcoin, live: every BTC-USD trade on Coinbase')).toBeInTheDocument();
  });
});
