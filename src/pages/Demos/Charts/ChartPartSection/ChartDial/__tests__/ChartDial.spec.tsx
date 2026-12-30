import {render} from '@testing-library/react';
import {TestApp} from '@__test_support/TestApp';
import {appAddress} from '@__test_support/appAddress';
import {tabbing} from '@__test_support/tabbing';
import {chartPageAt, demosAt} from '@pages/Demos/__test_support';
import {partFoot} from '@pages/Demos/part/PartFoot/__test_support/partFoot';
import {partsHead} from '@pages/Demos/PartsLayout/PartsHead/__test_support/partsHead';
import {chartDial} from '../__test_support/chartDial';
import {drawnCandles} from '../../../chartDrawingPart/DrawnCandles/__test_support/drawnCandles';
import {drawnPie} from '../../../chartDrawingPart/DrawnPie/__test_support/drawnPie';
import {drawnPressure} from '../../../chartDrawingPart/DrawnPressure/__test_support/drawnPressure';
import {tradeSocketPart} from '../../../tradeSocketPart/__test_support/tradeSocketPart';

const chartDrawingPage = demosAt('charts');

describe('choosing the chart part 1 draws', () => {
  test('should offer the charts built so far', async () => {
    render(<TestApp at={chartDrawingPage}/>);

    expect(await chartDial.offered()).toEqual(['the price line', 'candles', 'pressure', 'the pie']);
  });

  test('should choose the price line until the reader chooses another', async () => {
    render(<TestApp at={chartDrawingPage}/>);

    expect(await chartDial.chosen()).toHaveAccessibleName('the price line');
  });

  test('should offer the dial beside the parts navigation, not among its links', async () => {
    render(<TestApp at={chartDrawingPage}/>);

    await chartDial.offered();

    expect(await chartDial.amongTheParts()).not.toBeInTheDocument();
  });

  test('should draw a candle for each bucket once the reader chooses candles', async () => {
    render(<TestApp at={chartDrawingPage}/>);

    await chartDial.choose('candles');

    expect(await drawnCandles.theExhibit()).toBeInTheDocument();
  });

  test('should show the pressure exhibit once the reader chooses pressure', async () => {
    render(<TestApp at={chartDrawingPage}/>);

    await chartDial.choose('pressure');

    expect(await drawnPressure.theExhibit()).toBeInTheDocument();
  });

  test('should show the pie exhibit once the reader chooses the pie', async () => {
    render(<TestApp at={chartDrawingPage}/>);

    await chartDial.choose('the pie');

    expect(await drawnPie.theExhibit()).toBeInTheDocument();
  });

  test('should mark the chart the reader chose', async () => {
    render(<TestApp at={chartDrawingPage}/>);

    await chartDial.choose('candles');

    expect(await chartDial.chosen()).toHaveAccessibleName('candles');
  });

  test('should keep the chosen chart in the address', async () => {
    render(<TestApp at={chartDrawingPage}/>);

    await chartDial.choose('candles');

    expect(await appAddress.movedOnFrom(chartDrawingPage)).toBe(`${chartDrawingPage}?demos-builds=candles`);
  });

  test('should draw the chart a copied address chose', async () => {
    render(<TestApp at={demosAt('charts', '?demos-builds=candles')}/>);

    expect(await drawnCandles.theExhibit()).toBeInTheDocument();
  });

  test('should choose the price line when an address names a chart the tutorial doesn’t build', async () => {
    render(<TestApp at={demosAt('charts', '?demos-builds=volume')}/>);

    expect(await chartDial.chosen()).toHaveAccessibleName('the price line');
  });

  test('should keep the chosen chart when the reader starts again', async () => {
    const candlesAtFive = demosAt('charts', '?demos-builds=candles&demos-buckets=5');
    render(<TestApp at={candlesAtFive}/>);

    await drawnCandles.startAgain();

    expect(await appAddress.movedOnFrom(candlesAtFive)).toBe(`${chartDrawingPage}?demos-builds=candles`);
  });

  test('should keep candles drawn for a reader who goes on to the next part and comes back by its foot', async () => {
    render(<TestApp at={demosAt('charts', '?demos-builds=candles')}/>);
    await partFoot.follow('Next: 2. Open a socket');
    await tradeSocketPart.place();

    await partFoot.follow('Previous: 1. Draw the chart');

    expect(await drawnCandles.theExhibit()).toBeInTheDocument();
  });

  test('should come just before Show parts for a keyboard reader who has hidden the parts', async () => {
    render(<TestApp at={demosAt('charts', '?demos-parts=hidden')}/>);
    await tabbing.to(await chartDial.chosen());

    await tabbing.toTheNextStop();

    expect(await partsHead.offersShowParts()).toHaveFocus();
  });

  test('should offer no chart on the parts after the first', async () => {
    render(<TestApp at={chartPageAt('open-a-socket')}/>);

    await partsHead.offersHideParts();

    expect(chartDial.foundNow()).not.toBeInTheDocument();
  });
});
