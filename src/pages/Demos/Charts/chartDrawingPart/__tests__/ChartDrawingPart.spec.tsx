import {render, waitFor} from '@testing-library/react';
import {announcements} from '@__test_support/announcements';
import {TestApp} from '@__test_support/TestApp';
import {appAddress} from '@__test_support/appAddress';
import {standInFeed} from '@components/market/__test_support';
import {chartPageAt, demosPage, demosAt} from '@pages/Demos/__test_support';
import {demoTabs} from '@pages/Demos/DemoTabs/__test_support/demoTabs';
import {partFoot} from '@pages/Demos/part/PartFoot/__test_support/partFoot';
import {ChartDrawingPart} from '@pages/Demos/Charts/chartDrawingPart';
import {Tabs} from '@pages/Demos/tab';
import {PrerenderedPart} from '@pages/Demos/__test_support/PrerenderedPart';
import {chartDial} from '../../ChartPartSection/ChartDial/__test_support/chartDial';
import {chartDrawingPart} from '../__test_support/chartDrawingPart';
import {workspacePart} from '../../workspacePart/__test_support/workspacePart';
import {Paths, repository} from '@navigation';

const chartDrawingPage = demosAt('charts');

describe('drawing the chart', () => {
  test('should keep what the script does out of what a screen reader announces', async () => {
    render(<TestApp at={chartDrawingPage}/>);

    expect(announcements.include(await chartDrawingPart.script())).toBe(false);
  });

  test('should list the four made-up buckets’ closing prices beside the buttons', async () => {
    render(<TestApp at={chartDrawingPage}/>);

    expect(await chartDrawingPart.closingPrices()).toHaveTextContent(/^closing prices: 103, 101, 106, 104$/);
  });

  test('should say over and under the drawing the highest and the lowest of the four closes', async () => {
    render(<TestApp at={chartDrawingPage}/>);

    expect(await chartDrawingPart.highestClose()).toHaveTextContent(/^highest close: 106$/);
    expect(await chartDrawingPart.lowestClose()).toHaveTextContent(
      /^lowest close: 101\. The dashed line is the first close, and the dot is the newest\.$/);
  });

  test('should say the newest close is at or above the first, so the line is green', async () => {
    render(<TestApp at={chartDrawingPage}/>);

    expect(await chartDrawingPart.result()).toHaveTextContent(
      /^4 closing prices, one line\. The newest close is 104, at or above the first, so the line is green\.$/);
  });

  test('should add the next bucket’s close to the list', async () => {
    render(<TestApp at={chartDrawingPage}/>);

    await chartDrawingPart.addNextBucket();

    expect(await chartDrawingPart.closingPrices()).toHaveTextContent(/^closing prices: 103, 101, 106, 104, 98$/);
  });

  test('should say under the drawing when the next bucket’s close is the lowest', async () => {
    render(<TestApp at={chartDrawingPage}/>);

    await chartDrawingPart.addNextBucket();

    expect(await chartDrawingPart.lowestClose()).toHaveTextContent(/^lowest close: 98\. /);
  });

  test('should say the newest close is below the first, so the line is orange', async () => {
    render(<TestApp at={chartDrawingPage}/>);

    await chartDrawingPart.addNextBucket();

    expect(await chartDrawingPart.result()).toHaveTextContent(
      /^5 closing prices, one line\. The newest close is 98, below the first, so the line is orange\.$/);
  });

  test('should keep the number of buckets in the address', async () => {
    render(<TestApp at={chartDrawingPage}/>);

    await chartDrawingPart.addNextBucket();

    expect(await appAddress.movedOnFrom(chartDrawingPage)).toBe(`${chartDrawingPage}?demos-buckets=5`);
  });

  test('a drawing saved with the old name for its buckets draws that many, and reads with the new name', async () => {
    render(<TestApp at={demosAt('charts', '?buckets=6')}/>);

    await waitFor(() => expect(appAddress.search()).toHaveTextContent(/^\?demos-buckets=6$/));
    expect(await chartDrawingPart.closingPrices()).toHaveTextContent(/^closing prices: 103, 101, 106, 104, 98, 102$/);
  });

  test('should draw as many buckets as a copied address holds', async () => {
    render(<TestApp at={demosAt('charts', '?demos-buckets=6')}/>);

    expect(await chartDrawingPart.closingPrices()).toHaveTextContent(/^closing prices: 103, 101, 106, 104, 98, 102$/);
  });

  test('should draw the first four buckets when an address asks for more buckets than there are', async () => {
    render(<TestApp at={demosAt('charts', '?demos-buckets=8')}/>);

    expect(await chartDrawingPart.closingPrices()).toHaveTextContent(/^closing prices: 103, 101, 106, 104$/);
  });

  test('should draw the first four buckets when an address asks for fewer than four', async () => {
    render(<TestApp at={demosAt('charts', '?demos-buckets=3')}/>);

    expect(await chartDrawingPart.closingPrices()).toHaveTextContent(/^closing prices: 103, 101, 106, 104$/);
  });

  test('should offer neither the next bucket nor a fresh start before the page’s script runs', async () => {
    render(<TestApp at={chartDrawingPage}>
      <PrerenderedPart tab={Tabs.charts}><ChartDrawingPart/></PrerenderedPart>
    </TestApp>);

    expect(await chartDrawingPart.nextBucket()).toBeDisabled();
    expect(await chartDrawingPart.startAgainButton()).toBeDisabled();
  });

  test('should stop offering the next bucket once the seventh is drawn', async () => {
    render(<TestApp at={demosAt('charts', '?demos-buckets=6')}/>);

    await chartDrawingPart.addNextBucket();

    expect(await chartDrawingPart.nextBucket()).toHaveAttribute('aria-disabled', 'true');
    expect(await chartDrawingPart.nextBucket()).toHaveFocus();
  });

  test('should keep the seven buckets when the reader presses for another', async () => {
    render(<TestApp at={demosAt('charts', '?demos-buckets=7')}/>);

    await chartDrawingPart.addNextBucket();

    expect(await chartDrawingPart.closingPrices()).toHaveTextContent(/^closing prices: 103, 101, 106, 104, 98, 102, 109$/);
  });

  test('should go back to the first four buckets when the reader starts again', async () => {
    render(<TestApp at={demosAt('charts', '?demos-buckets=6')}/>);

    await chartDrawingPart.startAgain();

    expect(await chartDrawingPart.closingPrices()).toHaveTextContent(/^closing prices: 103, 101, 106, 104$/);
  });

  test('should leave the number of buckets out of the address when the reader starts again', async () => {
    const sixBuckets = demosAt('charts', '?demos-buckets=6');
    render(<TestApp at={sixBuckets}/>);

    await chartDrawingPart.startAgain();

    expect(await appAddress.movedOnFrom(sixBuckets)).toBe(chartDrawingPage);
  });
});

describe('the drawing’s listings', () => {
  test('should give each line of the HTML a note on what it means and a line under it on when we change it', async () => {
    render(<TestApp at={chartDrawingPage}/>);

    expect(chartDrawingPart.linesUnderEachPiece(await chartDrawingPart.htmlListing())).toEqual([2, 2, 2, 2, 2, 2]);
  });

  test('should give each piece of the CSS a note on what it means and a line under it on when we change it', async () => {
    render(<TestApp at={chartDrawingPage}/>);

    expect(chartDrawingPart.linesUnderEachPiece(await chartDrawingPart.cssListing()))
      .toEqual([2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2]);
  });

  test('should link the working code on the site', async () => {
    render(<TestApp at={chartDrawingPage}/>);

    expect(await chartDrawingPart.workingCode()).toEqual([
      ['chartDrawingPart/drawings/handDrawnLine.ts', repository.file('src/pages/Demos/Charts/chartDrawingPart/drawings/handDrawnLine.ts')],
      ['chartDrawingPart/drawings/printedNumber.ts', repository.file('src/pages/Demos/Charts/chartDrawingPart/drawings/printedNumber.ts')],
      ['Charts/sparkline.ts', repository.file('src/pages/Demos/Charts/sparkline.ts')]
    ]);
  });
});

describe('the draw the chart part', () => {
  test('should be the first of the five chart parts', async () => {
    render(<TestApp at={chartDrawingPage}/>);

    expect(await chartDrawingPart.place()).toHaveTextContent('Charts · part 1 of 5');
  });

  test('should open on what the part says in the parts list', async () => {
    render(<TestApp at={chartDrawingPage}/>);

    expect(await chartDrawingPart.opening())
      .toHaveTextContent(/^A few closing prices become a line you read at a glance, with no charting library\.$/);
  });

  test('should name the bucket buttons the trades, in buckets of time', async () => {
    render(<TestApp at={chartDrawingPage}/>);

    expect(await chartDrawingPart.buckets()).toHaveAccessibleName('The trades, in buckets of time');
  });

  test('should name the drawing by its window’s title, its size 240 across and 60 down', async () => {
    render(<TestApp at={chartDrawingPage}/>);

    expect(await chartDrawingPart.figureNamed('The drawing · 240 across, 60 down')).toContainElement(
      await chartDrawingPart.highestClose());
  });

  test('should say nothing is measured, and the browser stretches the drawing to its width', async () => {
    render(<TestApp at={chartDrawingPage}/>);

    expect(await chartDrawingPart.stretchNote()).toHaveTextContent(new RegExp(
      '^Nothing on the page is measured\\. The points are worked out in the drawing’s own 240 by 60, ' +
      'and the browser stretches the drawing to the width it has\\.$'));
  });

  test('should lead back to the drag sort tab', async () => {
    render(<TestApp at={chartDrawingPage}/>);

    await partFoot.follow('Previous tab: Drag sort');

    expect(await appAddress.movedOnFrom(chartDrawingPage)).toBe(demosAt('drag-and-drop'));
  });

  test('should lead on to opening a socket', async () => {
    render(<TestApp at={chartDrawingPage}/>);

    await partFoot.follow('Next: 2. Open a socket');

    expect(await appAddress.movedOnFrom(chartDrawingPage)).toBe(chartPageAt('open-a-socket'));
  });
});

describe('a link saved to an old charts address', () => {
  test('should open the first part with the price line chosen when it names the old price line page', async () => {
    const old = chartPageAt('price');
    render(<TestApp at={old}/>);

    expect(await appAddress.movedOnFrom(old)).toBe(demosAt('charts', '?demos-builds=price'));
    expect(await chartDial.chosen()).toHaveAccessibleName('the price line');
  });

  test('should open the first part with candles chosen when it names the old candles page', async () => {
    const old = chartPageAt('candles');
    render(<TestApp at={old}/>);

    expect(await appAddress.movedOnFrom(old)).toBe(demosAt('charts', '?demos-builds=candles'));
    expect(await chartDial.chosen()).toHaveAccessibleName('candles');
  });

  test('should open the first part with pressure chosen when it names the old pressure page', async () => {
    const old = chartPageAt('pressure');
    render(<TestApp at={old}/>);

    expect(await appAddress.movedOnFrom(old)).toBe(demosAt('charts', '?demos-builds=pressure'));
    expect(await chartDial.chosen()).toHaveAccessibleName('pressure');
  });

  test('should open the first part with the pie chosen when it names the old pie page', async () => {
    const old = chartPageAt('pie');
    render(<TestApp at={old}/>);

    expect(await appAddress.movedOnFrom(old)).toBe(demosAt('charts', '?demos-builds=pie'));
    expect(await chartDial.chosen()).toHaveAccessibleName('the pie');
  });

  test('should open the first part at the tab, keeping its choices and its place, when it names the part’s old page', async () => {
    const old = chartPageAt('draw-the-chart', '?demos-builds=candles');
    render(<TestApp at={`${old}#draw-the-chart-heading`}/>);

    expect(await appAddress.movedOnFrom(old)).toBe(demosAt('charts', '?demos-builds=candles'));
    expect(appAddress.fragment()).toBe('#draw-the-chart-heading');
  });

  test('should open the workspace with its desk when it names the charts by their old name', async () => {
    const old = demosAt('charts', '?charts=price,pie');
    render(<TestApp at={old}/>);

    expect(await appAddress.movedOnFrom(old)).toBe(chartPageAt('the-workspace', '?demos-charts=price,pie'));
    expect(await workspacePart.verdict()).toHaveTextContent(/^2 charts on the desk: Price line, Pie\.$/);
  });
});

test('a link to the charts tab that names its charts by their new name stays on the first part', async () => {
  const saved = demosAt('charts', '?demos-charts=price,pie');
  render(<TestApp at={saved}/>);

  expect(await chartDrawingPart.result()).toBeInTheDocument();
  expect(appAddress.shown()).toBe(saved);
});

describe('the charts tab’s introduction', () => {
  test('should say what it assumes from earlier tabs, linking each tab it names', async () => {
    render(<TestApp at={demosAt('charts')}/>);

    expect(await demoTabs.assumedLinks('Charts')).toEqual([
      ['accordions tab', `${Paths.demos}accordions/`],
      ['z-index tab', `${Paths.demos}z-index/`],
      ['drag sort tab', `${Paths.demos}drag-and-drop/the-same-moves-from-the-keyboard/`]
    ]);
  });
});

describe('the links to other tabs', () => {
  test('should link each tab it names to that tab', async () => {
    const feed = await standInFeed.listens();
    render(<TestApp at={demosAt('charts')} feed={feed}/>);
    await standInFeed.waitsForSubscriber(feed);

    const tab = await demoTabs.arrivedOn('Charts');

    expect(demosPage.linksToTabsIn(tab)).toEqual([
      ['accordions tab', `${Paths.demos}accordions/`],
      ['z-index tab', `${Paths.demos}z-index/`]
    ]);
  });
});
