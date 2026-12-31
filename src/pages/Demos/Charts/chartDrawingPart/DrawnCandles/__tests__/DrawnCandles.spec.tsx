import {render} from '@testing-library/react';
import {announcements} from '@__test_support/announcements';
import {TestApp} from '@__test_support/TestApp';
import {demosAt} from '@pages/Demos/__test_support';
import {drawnCandles} from '../__test_support/drawnCandles';
import {repository} from '@navigation';

const candlesPage = demosAt('charts', '?demos-builds=candles');

describe('drawing the candles', () => {
  test('should keep what the script does out of what a screen reader announces', async () => {
    render(<TestApp at={candlesPage}/>);

    expect(announcements.include(await drawnCandles.script())).toBe(false);
  });

  test('should open the part with the need the candles answer', async () => {
    render(<TestApp at={candlesPage}/>);

    expect(await drawnCandles.opening()).toHaveTextContent(/^The trader can read the same trades as candles, so that each bucket of time shows its open, its close, its high and low, and its volume\.$/);
  });

  test('should name the drawing by its size and the volume under it', async () => {
    render(<TestApp at={candlesPage}/>);

    expect(await drawnCandles.drawingCaption()).toHaveTextContent(
      /^The drawing · 240 across, 80 down, and the volume under it$/);
  });

  test('should list each of the four buckets’ open, high, low, close and volume beside the buttons', async () => {
    render(<TestApp at={candlesPage}/>);

    expect(await drawnCandles.listed()).toHaveTextContent(
      /^open, high, low, close, volume: 100 104 99 103 9 \| 103 105 100 101 7 \| 101 107 101 106 10 \| 106 106 103 104 7$/);
  });

  test('should say over the drawing the highest price of any bucket', async () => {
    render(<TestApp at={candlesPage}/>);

    expect(await drawnCandles.highest()).toHaveTextContent(/^highest: 107$/);
  });

  test('should say under the drawing the lowest price of any bucket, and what the bars under the candles are', async () => {
    render(<TestApp at={candlesPage}/>);

    expect(await drawnCandles.lowest()).toHaveTextContent(
      /^lowest: 99\. Under the candles: how much changed hands in each bucket\.$/);
  });

  test('should say there is one candle for each bucket', async () => {
    render(<TestApp at={candlesPage}/>);

    expect(await drawnCandles.result()).toHaveTextContent(
      /^4 buckets, 4 candles\. Add a bucket, and every candle slides to its new place and size\.$/);
  });

  test('should stop asking the reader to add a bucket once every bucket is drawn', async () => {
    render(<TestApp at={demosAt('charts', '?demos-builds=candles&demos-buckets=7')}/>);

    expect(await drawnCandles.result()).toHaveTextContent(/^7 buckets, 7 candles\.$/);
  });

  test('should add the next bucket to the list', async () => {
    render(<TestApp at={candlesPage}/>);

    await drawnCandles.addNextBucket();

    expect(await drawnCandles.listed()).toHaveTextContent(/ \| 106 106 103 104 7 \| 104 104 97 98 11$/);
  });

  test('should link the working code on the site', async () => {
    render(<TestApp at={candlesPage}/>);

    expect(await drawnCandles.workingCode()).toEqual([
      ['Candles/candleShapes.ts', repository.file('src/pages/Demos/Charts/Candles/candleShapes.ts')],
      ['Charts/Bar.tsx', repository.file('src/pages/Demos/Charts/Bar.tsx')]
    ]);
  });

  test('should show the HTML that draws the candles, found by its heading', async () => {
    render(<TestApp at={candlesPage}/>);

    expect(await drawnCandles.htmlListing()).toBeInTheDocument();
  });
});
