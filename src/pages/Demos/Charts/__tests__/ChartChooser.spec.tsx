import {render} from '@testing-library/react';
import {TestApp} from '@__test_support/TestApp';
import {appAddress} from '@__test_support/address';
import {chartPageAt} from '@pages/Demos/__test_support';
import {partsFold} from '@pages/Demos/__test_support/parts-fold';
import {chartChooser, drawTheCandles, drawThePie, drawThePressure} from '@pages/Demos/Charts/__test_support';

const drawTheChartsPage = chartPageAt('draw-the-chart');

describe('choosing the chart part 1 draws', () => {
  test('should offer the charts built so far', async () => {
    render(<TestApp at={drawTheChartsPage}/>);

    expect(await chartChooser.offered()).toEqual(['the price line', 'candles', 'pressure', 'the pie']);
  });

  test('should choose the price line until the reader chooses another', async () => {
    render(<TestApp at={drawTheChartsPage}/>);

    expect(await chartChooser.chosen()).toHaveAccessibleName('the price line');
  });

  test('should offer the chooser beside the parts navigation, not among its links', async () => {
    render(<TestApp at={drawTheChartsPage}/>);

    await chartChooser.offered();

    expect(await chartChooser.amongTheParts()).not.toBeInTheDocument();
  });

  test('should draw a candle for each bucket once the reader chooses candles', async () => {
    render(<TestApp at={drawTheChartsPage}/>);

    await chartChooser.choose('candles');

    expect(await drawTheCandles.theExhibit()).toBeInTheDocument();
  });

  test('should show the pressure exhibit once the reader chooses pressure', async () => {
    render(<TestApp at={drawTheChartsPage}/>);

    await chartChooser.choose('pressure');

    expect(await drawThePressure.theExhibit()).toBeInTheDocument();
  });

  test('should show the pie exhibit once the reader chooses the pie', async () => {
    render(<TestApp at={drawTheChartsPage}/>);

    await chartChooser.choose('the pie');

    expect(await drawThePie.theExhibit()).toBeInTheDocument();
  });

  test('should mark the chart the reader chose', async () => {
    render(<TestApp at={drawTheChartsPage}/>);

    await chartChooser.choose('candles');

    expect(await chartChooser.chosen()).toHaveAccessibleName('candles');
  });

  test('should keep the chosen chart in the address', async () => {
    render(<TestApp at={drawTheChartsPage}/>);

    await chartChooser.choose('candles');

    expect(await appAddress.movedOnFrom(drawTheChartsPage)).toBe(`${drawTheChartsPage}?demos-builds=candles`);
  });

  test('should draw the chart a copied address chose', async () => {
    render(<TestApp at={chartPageAt('draw-the-chart', '?demos-builds=candles')}/>);

    expect(await drawTheCandles.theExhibit()).toBeInTheDocument();
  });

  test('should choose the price line when an address names a chart the tutorial doesn’t build', async () => {
    render(<TestApp at={chartPageAt('draw-the-chart', '?demos-builds=volume')}/>);

    expect(await chartChooser.chosen()).toHaveAccessibleName('the price line');
  });

  test('should keep the chosen chart when the reader starts again', async () => {
    const candlesAtFive = chartPageAt('draw-the-chart', '?demos-builds=candles&demos-buckets=5');
    render(<TestApp at={candlesAtFive}/>);

    await drawTheCandles.startAgain();

    expect(await appAddress.movedOnFrom(candlesAtFive)).toBe(`${drawTheChartsPage}?demos-builds=candles`);
  });

  test('should offer no chart on the parts after the first', async () => {
    render(<TestApp at={chartPageAt('open-a-socket')}/>);

    await partsFold.offersHideParts();

    expect(chartChooser.foundNow()).not.toBeInTheDocument();
  });
});
