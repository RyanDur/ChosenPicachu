import {render} from '@testing-library/react';
import {TestApp} from '@__test_support/TestApp';
import {chartPageAt} from '@pages/Demos/__test_support';
import {drawTheCandles} from '@pages/Demos/Charts/__test_support';
import {repository} from '@navigation';

const theCandlesPage = chartPageAt('draw-the-chart', '?demos-builds=candles');

describe('drawing the candles', () => {
  test('should open the part with the need the candles answer', async () => {
    render(<TestApp at={theCandlesPage}/>);

    expect(await drawTheCandles.opening()).toHaveTextContent(/^The trader can read the same trades as candles, so that each bucket of time shows its open, its close, its high and low, and its volume\.$/);
  });

  test('should name the drawing by its size and the volume under it', async () => {
    render(<TestApp at={theCandlesPage}/>);

    expect(await drawTheCandles.drawingCaption()).toHaveTextContent(
      /^The drawing · 240 across, 80 down, and the volume under it$/);
  });

  test('should list each of the four buckets’ open, high, low, close and volume beside the buttons', async () => {
    render(<TestApp at={theCandlesPage}/>);

    expect(await drawTheCandles.listed()).toHaveTextContent(
      /^open, high, low, close, volume: 100 104 99 103 9 \| 103 105 100 101 7 \| 101 107 101 106 10 \| 106 106 103 104 7$/);
  });

  test('should say over the drawing the highest price of any bucket', async () => {
    render(<TestApp at={theCandlesPage}/>);

    expect(await drawTheCandles.highest()).toHaveTextContent(/^highest: 107$/);
  });

  test('should say under the drawing the lowest price of any bucket, and what the bars under the candles are', async () => {
    render(<TestApp at={theCandlesPage}/>);

    expect(await drawTheCandles.lowest()).toHaveTextContent(
      /^lowest: 99\. Under the candles: how much changed hands in each bucket\.$/);
  });

  test('should say there is one candle for each bucket', async () => {
    render(<TestApp at={theCandlesPage}/>);

    expect(await drawTheCandles.result()).toHaveTextContent(
      /^4 buckets, 4 candles\. Add a bucket, and every candle slides to its new place and size\.$/);
  });

  test('should stop asking the reader to add a bucket once every bucket is drawn', async () => {
    render(<TestApp at={chartPageAt('draw-the-chart', '?demos-builds=candles&demos-buckets=7')}/>);

    expect(await drawTheCandles.result()).toHaveTextContent(/^7 buckets, 7 candles\.$/);
  });

  test('should add the next bucket to the list', async () => {
    render(<TestApp at={theCandlesPage}/>);

    await drawTheCandles.addTheNextBucket();

    expect(await drawTheCandles.listed()).toHaveTextContent(/ \| 106 106 103 104 7 \| 104 104 97 98 11$/);
  });

  test('should mark the first candle as the buy side, since it closed above its open, in the HTML listing', async () => {
    render(<TestApp at={theCandlesPage}/>);

    expect(await drawTheCandles.htmlListing()).toHaveTextContent('<g class="candle buy-side">');
  });

  test('should stand the first candle’s body on its open, in the HTML listing', async () => {
    render(<TestApp at={theCandlesPage}/>);

    expect(await drawTheCandles.htmlListing()).toHaveTextContent('--shape-foot: 70px;');
  });

  test('should stretch the first candle’s body from its open to its close, in the HTML listing', async () => {
    render(<TestApp at={theCandlesPage}/>);

    expect(await drawTheCandles.htmlListing()).toHaveTextContent('--shape-height: 30;');
  });

  test('should stand the first candle’s wick in the middle of its bucket, in the HTML listing', async () => {
    render(<TestApp at={theCandlesPage}/>);

    expect(await drawTheCandles.htmlListing()).toHaveTextContent('--shape-x: 24px;');
  });

  test('should rescale the first candle once the next bucket reaches lower, in the HTML listing', async () => {
    render(<TestApp at={theCandlesPage}/>);

    await drawTheCandles.addTheNextBucket();

    expect(await drawTheCandles.htmlListing()).toHaveTextContent('--shape-foot: 56px;');
  });

  test('should link the working code on the site', async () => {
    render(<TestApp at={theCandlesPage}/>);

    expect(await drawTheCandles.workingCode()).toEqual([
      ['Candles/candle-shapes.ts', repository.file('src/pages/Demos/Charts/Candles/candle-shapes.ts')],
      ['Charts/Bar.tsx', repository.file('src/pages/Demos/Charts/Bar.tsx')]
    ]);
  });
});
