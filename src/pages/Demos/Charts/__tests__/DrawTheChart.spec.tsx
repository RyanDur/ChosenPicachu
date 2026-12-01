import {render, waitFor} from '@testing-library/react';
import {TestApp} from '@__test_support/TestApp';
import {appAddress} from '@__test_support/address';
import {chartPageAt, demosAt, pageFoot} from '@pages/Demos/__test_support';
import {drawTheChart} from '@pages/Demos/Charts/__test_support';
import {repository} from '@navigation';

const drawTheChartsPage = chartPageAt('draw-the-chart');

describe('drawing the chart', () => {
  test('should draw the line from four made-up buckets, their closing prices listed beside the buttons', async () => {
    render(<TestApp at={drawTheChartsPage}/>);

    expect(await drawTheChart.closingPrices()).toHaveTextContent(/^closing prices: 103, 101, 106, 104$/);
    expect(await drawTheChart.htmlListing()).toHaveTextContent('points="0,36 48,60 96,0 144,24 "/>');
  });

  test('should say over and under the drawing the highest and the lowest of the four closes', async () => {
    render(<TestApp at={drawTheChartsPage}/>);

    expect(await drawTheChart.highestClose()).toHaveTextContent(/^highest close: 106$/);
    expect(await drawTheChart.lowestClose()).toHaveTextContent(
      /^lowest close: 101\. The dashed line is the first close, and the dot is the newest\.$/);
  });

  test('should say the newest close is at or above the first, so the line is green', async () => {
    render(<TestApp at={drawTheChartsPage}/>);

    expect(await drawTheChart.result()).toHaveTextContent(
      /^4 closing prices, one line\. The newest close is 104, at or above the first, so the line is green\.$/);
  });

  test('should add the next bucket’s close to the list', async () => {
    render(<TestApp at={drawTheChartsPage}/>);

    await drawTheChart.addTheNextBucket();

    expect(await drawTheChart.closingPrices()).toHaveTextContent(/^closing prices: 103, 101, 106, 104, 98$/);
  });

  test('should draw the line through the next bucket’s close, in the HTML listing', async () => {
    render(<TestApp at={drawTheChartsPage}/>);

    await drawTheChart.addTheNextBucket();

    expect(await drawTheChart.htmlListing()).toHaveTextContent('points="0,22.5 40,37.5 80,0 120,15 160,60"/>');
  });

  test('should move the dashed line to the first close as the next bucket rescales the drawing', async () => {
    render(<TestApp at={drawTheChartsPage}/>);

    await drawTheChart.addTheNextBucket();

    expect(await drawTheChart.htmlListing()).toHaveTextContent('y1="22.5" y2="22.5"/>');
  });

  test('should mark the drawing as the buy side while the newest close is at or above the first', async () => {
    render(<TestApp at={drawTheChartsPage}/>);

    expect(await drawTheChart.htmlListing()).toHaveTextContent('<svg class="hand-drawn-line buy-side"');
  });

  test('should mark the drawing as the sell side once the newest close falls below the first', async () => {
    render(<TestApp at={drawTheChartsPage}/>);

    await drawTheChart.addTheNextBucket();

    expect(await drawTheChart.htmlListing()).toHaveTextContent('<svg class="hand-drawn-line sell-side"');
  });

  test('should move the dot to the next bucket’s close, in the CSS listing', async () => {
    render(<TestApp at={drawTheChartsPage}/>);

    await drawTheChart.addTheNextBucket();

    expect(await drawTheChart.cssListing()).toHaveTextContent('translate: 160px 60px;');
  });

  test('should say under the drawing when the next bucket’s close is the lowest', async () => {
    render(<TestApp at={drawTheChartsPage}/>);

    await drawTheChart.addTheNextBucket();

    expect(await drawTheChart.lowestClose()).toHaveTextContent(/^lowest close: 98\. /);
  });

  test('should say the newest close is below the first, so the line is orange', async () => {
    render(<TestApp at={drawTheChartsPage}/>);

    await drawTheChart.addTheNextBucket();

    expect(await drawTheChart.result()).toHaveTextContent(
      /^5 closing prices, one line\. The newest close is 98, below the first, so the line is orange\.$/);
  });

  test('should place each point to a tenth', async () => {
    render(<TestApp at={chartPageAt('draw-the-chart', '?demos-buckets=6')}/>);

    expect(await drawTheChart.htmlListing()).toHaveTextContent(
      'points="0,22.5 34.3,37.5 68.6,0 102.9,15 137.1,60 171.4,30"/>');
  });

  test('should keep the number of buckets in the address', async () => {
    render(<TestApp at={drawTheChartsPage}/>);

    await drawTheChart.addTheNextBucket();

    expect(await appAddress.movedOnFrom(drawTheChartsPage)).toBe(`${drawTheChartsPage}?demos-buckets=5`);
  });

  test('a drawing saved with the old name for its buckets draws that many, and reads with the new name', async () => {
    render(<TestApp at={chartPageAt('draw-the-chart', '?buckets=6')}/>);

    await waitFor(() => expect(appAddress.search()).toHaveTextContent(/^\?demos-buckets=6$/));
    expect(await drawTheChart.htmlListing()).toHaveTextContent(
      'points="0,22.5 34.3,37.5 68.6,0 102.9,15 137.1,60 171.4,30"/>');
  });

  test('should draw as many buckets as a copied address holds', async () => {
    render(<TestApp at={chartPageAt('draw-the-chart', '?demos-buckets=6')}/>);

    expect(await drawTheChart.closingPrices()).toHaveTextContent(/^closing prices: 103, 101, 106, 104, 98, 102$/);
  });

  test('should draw the first four buckets when an address asks for more buckets than there are', async () => {
    render(<TestApp at={chartPageAt('draw-the-chart', '?demos-buckets=8')}/>);

    expect(await drawTheChart.closingPrices()).toHaveTextContent(/^closing prices: 103, 101, 106, 104$/);
  });

  test('should draw the first four buckets when an address asks for fewer than four', async () => {
    render(<TestApp at={chartPageAt('draw-the-chart', '?demos-buckets=3')}/>);

    expect(await drawTheChart.closingPrices()).toHaveTextContent(/^closing prices: 103, 101, 106, 104$/);
  });

  test('should stop offering the next bucket once the seventh is drawn', async () => {
    render(<TestApp at={chartPageAt('draw-the-chart', '?demos-buckets=6')}/>);

    await drawTheChart.addTheNextBucket();

    expect(await drawTheChart.theNextBucket()).toHaveAttribute('aria-disabled', 'true');
    expect(await drawTheChart.theNextBucket()).toHaveFocus();
  });

  test('should keep the seven buckets when the reader presses for another', async () => {
    render(<TestApp at={chartPageAt('draw-the-chart', '?demos-buckets=7')}/>);

    await drawTheChart.addTheNextBucket();

    expect(await drawTheChart.closingPrices()).toHaveTextContent(/^closing prices: 103, 101, 106, 104, 98, 102, 109$/);
  });

  test('should go back to the first four buckets when the reader starts again', async () => {
    render(<TestApp at={chartPageAt('draw-the-chart', '?demos-buckets=6')}/>);

    await drawTheChart.startAgain();

    expect(await drawTheChart.closingPrices()).toHaveTextContent(/^closing prices: 103, 101, 106, 104$/);
    expect(await drawTheChart.htmlListing()).toHaveTextContent('points="0,36 48,60 96,0 144,24 "/>');
  });

  test('should leave the number of buckets out of the address when the reader starts again', async () => {
    const sixBuckets = chartPageAt('draw-the-chart', '?demos-buckets=6');
    render(<TestApp at={sixBuckets}/>);

    await drawTheChart.startAgain();

    expect(await appAddress.movedOnFrom(sixBuckets)).toBe(drawTheChartsPage);
  });
});

describe('the drawing’s listings', () => {
  test('should give each line of the HTML a note on what it means and a line under it on when we change it', async () => {
    render(<TestApp at={drawTheChartsPage}/>);

    expect(drawTheChart.linesUnderEachPiece(await drawTheChart.htmlListing())).toEqual([2, 2, 2, 2, 2, 2]);
  });

  test('should give each piece of the CSS a note on what it means and a line under it on when we change it', async () => {
    render(<TestApp at={drawTheChartsPage}/>);

    expect(drawTheChart.linesUnderEachPiece(await drawTheChart.cssListing()))
      .toEqual([2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2]);
  });

  test('should link the working code on the site', async () => {
    render(<TestApp at={drawTheChartsPage}/>);

    expect(await drawTheChart.workingCode()).toEqual([
      ['DrawTheChart/hand-drawn.ts', repository.file('src/pages/Demos/Charts/DrawTheChart/hand-drawn.ts')],
      ['DrawTheChart/printed.ts', repository.file('src/pages/Demos/Charts/DrawTheChart/printed.ts')],
      ['Charts/sparkline.ts', repository.file('src/pages/Demos/Charts/sparkline.ts')]
    ]);
  });
});

describe('the draw the chart part', () => {
  test('should be the first of the six chart parts', async () => {
    render(<TestApp at={drawTheChartsPage}/>);

    expect(await drawTheChart.place()).toHaveTextContent('Charts · part 1 of 6');
  });

  test('should open on what the part says in the parts list', async () => {
    render(<TestApp at={drawTheChartsPage}/>);

    expect(await drawTheChart.opening())
      .toHaveTextContent(/^A few closing prices become a line you read at a glance, with no charting library\.$/);
  });

  test('should name the bucket buttons the trades, in buckets of time', async () => {
    render(<TestApp at={drawTheChartsPage}/>);

    expect(await drawTheChart.buckets()).toHaveAccessibleName('The trades, in buckets of time');
  });

  test('should name the drawing by its window’s title, its size 240 across and 60 down', async () => {
    render(<TestApp at={drawTheChartsPage}/>);

    expect(await drawTheChart.figureNamed('The drawing · 240 across, 60 down')).toContainElement(
      await drawTheChart.highestClose());
  });

  test('should say nothing is measured, and the browser stretches the drawing to its width', async () => {
    render(<TestApp at={drawTheChartsPage}/>);

    expect(await drawTheChart.howItStretches()).toHaveTextContent(new RegExp(
      '^Nothing on the page is measured\\. The points are worked out in the drawing’s own 240 by 60, ' +
      'and the browser stretches the drawing to the width it has\\.$'));
  });

  test('should lead back to the drag sort tab and on to the price line', async () => {
    render(<TestApp at={drawTheChartsPage}/>);

    expect(await pageFoot.leadsOn()).toEqual([
      ['Previous tab: Drag sort', demosAt('drag-and-drop')],
      ['Next: 2. Price line', chartPageAt('price')]
    ]);
  });
});
