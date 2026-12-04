import {render} from '@testing-library/react';
import {TestApp} from '@__test_support/TestApp';
import {demosAt} from '@pages/Demos/__test_support';
import {aggregations} from '@pages/Demos/Tables/__test_support';

const arrangementLine = 'The arrangement the store holds:';
const measuredLine = 'Measured at the grab:';
const reportLine = 'The move report, which a screen reader announces:';

const theVanillaColumnPart = async (): Promise<void> => {
  render(<TestApp at={demosAt('tables/column', '?demos-world=vanilla')}/>);
  await aggregations.framedBy('A column the trader can move');
};

const theColumnPart = async (): Promise<void> => {
  render(<TestApp at={demosAt('tables/column')}/>);
  await aggregations.framedBy('A column the trader can move');
};

describe('what the table tells under it on the part Move a column', () => {
  test('before any press, holds the columns in their first order', async () => {
    await theColumnPart();

    expect(aggregations.told(arrangementLine)).toBe('lookback, trades, buys, sells, volume, vwap, change');
  });

  test('in the vanilla world, holds the columns in their first order before the frame tells', async () => {
    await theVanillaColumnPart();

    expect(aggregations.told(arrangementLine)).toBe('lookback, trades, buys, sells, volume, vwap, change');
  });

  test('in the vanilla world, tells what was measured at a grab on the table that stands in for the frame', async () => {
    await theVanillaColumnPart();

    await aggregations.handOn('trades').press();

    expect(aggregations.told(measuredLine)).toMatch(/^the table starts /);
  });

  test('in the vanilla world, tells the report of a move on the table that stands in for the frame', async () => {
    await theVanillaColumnPart();

    await aggregations.moveColumnByKey('trades', '{ArrowRight}');

    expect(aggregations.told(reportLine)).toBe('trades moved to column 3 of 7');
  });

  test('before any press, has measured nothing', async () => {
    await theColumnPart();

    expect(aggregations.told(measuredLine)).toBe('nothing yet. Press a header.');
  });

  test('before any move, has reported nothing', async () => {
    await theColumnPart();

    expect(aggregations.told(reportLine)).toBe('nothing yet');
  });

  test('while a header is held, tells what was measured at the grab', async () => {
    await theColumnPart();

    await aggregations.handOn('trades').press();

    expect(aggregations.told(measuredLine)).toMatch(/^the table starts /);
  });

  test('once the header is let go, has nothing measured again', async () => {
    await theColumnPart();
    const hand = aggregations.handOn('trades');
    await hand.press();

    await hand.letGo();

    expect(aggregations.told(measuredLine)).toBe('nothing yet. Press a header.');
  });

  test('after a move, holds the columns in their new order', async () => {
    await theColumnPart();

    await aggregations.moveColumnByKey('trades', '{ArrowRight}');

    expect(aggregations.told(arrangementLine)).toBe('lookback, buys, trades, sells, volume, vwap, change');
  });

  test('after a move, tells the move report', async () => {
    await theColumnPart();

    await aggregations.moveColumnByKey('trades', '{ArrowRight}');

    expect(aggregations.told(reportLine)).toBe('trades moved to column 3 of 7');
  });

  test('a new press clears the last move’s report', async () => {
    await theColumnPart();
    await aggregations.moveColumnByKey('trades', '{ArrowRight}');

    await aggregations.handOn('buys').press();

    expect(aggregations.told(reportLine)).toBe('nothing yet');
  });
});
