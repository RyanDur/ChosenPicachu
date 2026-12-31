import {render, waitFor} from '@testing-library/react';
import {TestApp} from '@__test_support/TestApp';
import {standInTradeHistory} from '@__test_support/standInTradeHistory';
import {stoppedTime} from '@page/pageTime/stoppedTime';
import {demosAt} from '@pages/Demos/__test_support';
import {tradeHistoryRows} from '@components/market/__test_support';
import {aggregations} from '@pages/Demos/Tables/__test_support';

const movedColumns = 'A column that moves while the numbers keep arriving';
const orderedRows = 'A table that keeps its rows in order';
const movedRows = 'A row the trader can put on top';
const widenedColumns = 'A column the trader can widen';

const arrangementLine = 'The arrangement the store holds:';
const readLine = 'Read at the grab:';
const vanillaMeasuredLine = 'Measured at the grab:';
const reportLine = 'The move report, which a screen reader announces:';

const opensVanillaPart = async (part: 'column' | 'menu' | 'row', exhibit: string): Promise<void> => {
  render(<TestApp at={demosAt(`tables/${part}`, '?demos-world=vanilla')} time={stoppedTime}/>);
  await aggregations.framedBy(exhibit);
};

const opensColumnPart = async (): Promise<void> => {
  render(<TestApp at={demosAt('tables/column')}/>);
  await aggregations.framedBy(movedColumns);
};

describe('what the table tells under it on the part Move a column', () => {
  test('speaks only through the table\'s move report', async () => {
    await opensColumnPart();

    expect(aggregations.statusesIn(movedColumns)).toEqual([aggregations.moveReport()]);
  });

  test('before any press, holds the columns in their first order', async () => {
    await opensColumnPart();

    expect(aggregations.told(movedColumns, arrangementLine)).toBe('lookback, trades, buys, sells, volume, vwap, change');
  });

  test('in the vanilla world, holds the columns in their first order before the frame tells', async () => {
    await opensVanillaPart('column', movedColumns);

    expect(aggregations.told(movedColumns, arrangementLine)).toBe('lookback, trades, buys, sells, volume, vwap, change');
  });

  test('in the vanilla world, tells what was measured at a grab on the table that stands in for the frame', async () => {
    await opensVanillaPart('column', movedColumns);

    await aggregations.mouseButtonOn('trades').press();

    expect(aggregations.told(movedColumns, vanillaMeasuredLine)).toMatch(/^the table starts /);
  });

  test('in the vanilla world, tells the report of a move on the table that stands in for the frame', async () => {
    await opensVanillaPart('column', movedColumns);

    await aggregations.moveColumnByKey('trades', '{ArrowRight}');

    expect(aggregations.told(movedColumns, reportLine)).toBe('trades moved to column 3 of 7');
  });

  test('before any press, has measured nothing', async () => {
    await opensColumnPart();

    expect(aggregations.told(movedColumns, readLine)).toBe('nothing yet. Press a header.');
  });

  test('before any move, has reported nothing', async () => {
    await opensColumnPart();

    expect(aggregations.told(movedColumns, reportLine)).toBe('nothing yet');
  });

  test('while a header is held, tells the sizes read at the grab', async () => {
    await opensColumnPart();

    await aggregations.mouseButtonOn('trades').press();

    expect(aggregations.told(movedColumns, readLine)).toMatch(/^the table starts /);
  });

  test('once the header is let go, has nothing measured again', async () => {
    await opensColumnPart();
    const mouseButton = aggregations.mouseButtonOn('trades');
    await mouseButton.press();

    await mouseButton.letGo();

    expect(aggregations.told(movedColumns, readLine)).toBe('nothing yet. Press a header.');
  });

  test('after a move, holds the columns in their new order', async () => {
    await opensColumnPart();

    await aggregations.moveColumnByKey('trades', '{ArrowRight}');

    expect(aggregations.told(movedColumns, arrangementLine)).toBe('lookback, buys, trades, sells, volume, vwap, change');
  });

  test('after a move, tells the move report', async () => {
    await opensColumnPart();

    await aggregations.moveColumnByKey('trades', '{ArrowRight}');

    expect(aggregations.told(movedColumns, reportLine)).toBe('trades moved to column 3 of 7');
  });

  test('a new press clears the last move’s report', async () => {
    await opensColumnPart();
    await aggregations.moveColumnByKey('trades', '{ArrowRight}');

    await aggregations.mouseButtonOn('buys').press();

    expect(aggregations.told(movedColumns, reportLine)).toBe('nothing yet');
  });
});

const handedLine = 'The order the read hands the table:';

const opensOrderedPart = async (): Promise<void> => {
  render(<TestApp at={demosAt('tables/menu', '?demos-world=react')}/>);
  await aggregations.framedBy(orderedRows);
};

describe('what the table tells under it on the part Order the rows by a measure', () => {
  test('speaks only through the table\'s move report', async () => {
    await opensOrderedPart();

    expect(aggregations.statusesIn(orderedRows)).toEqual([aggregations.moveReport()]);
  });

  test('before any choice, holds the columns and the trader’s rows, ordered by no measure', async () => {
    await opensOrderedPart();

    expect(aggregations.told(orderedRows, arrangementLine)).toBe('columns: lookback, trades, buys, sells, volume, vwap, change. ' +
      'Rows: this minute, last 5 minutes, last 15 minutes, this hour, session. Ordered by: no measure.');
  });

  test('before any choice, hands the table the trader’s rows', async () => {
    await opensOrderedPart();

    expect(aggregations.told(orderedRows, handedLine)).toBe('this minute, last 5 minutes, last 15 minutes, this hour, session.');
  });

  test('once a measure orders the rows, holds that measure and its direction', async () => {
    await opensOrderedPart();

    await aggregations.sort('volume', 'descending');

    expect(aggregations.told(orderedRows, arrangementLine)).toMatch(/Ordered by: volume, descending\.$/);
  });

  test('before any press, asks for a grip or a header', async () => {
    await opensOrderedPart();

    expect(aggregations.told(orderedRows, readLine)).toBe('nothing yet. Press a grip or a header.');
  });

  test('while a row is held by its grip, tells where the rows start and how tall they are', async () => {
    await opensOrderedPart();

    await aggregations.mouseButtonOnGrip(1).press();

    expect(aggregations.told(orderedRows, readLine)).toMatch(/^the rows start /);
  });

  test('in the vanilla world, holds the trader’s rows before the frame tells', async () => {
    await opensVanillaPart('menu', orderedRows);

    expect(aggregations.told(orderedRows, arrangementLine))
      .toMatch(/\. Rows: this minute, last 5 minutes, last 15 minutes, this hour, session\. Ordered by: no measure\.$/);
  });
});

describe('what the table tells under it on the part Move a row', () => {
  const opensRowPart = async (): Promise<void> => {
    render(<TestApp at={demosAt('tables/row', '?demos-world=react')}/>);
    await aggregations.framedBy(movedRows);
  };

  test('speaks only through the table\'s move report', async () => {
    await opensRowPart();

    expect(aggregations.statusesIn(movedRows)).toEqual([aggregations.moveReport()]);
  });

  test('before any move, holds the columns and the rows in their first order', async () => {
    await opensRowPart();

    expect(aggregations.told(movedRows, arrangementLine)).toBe('columns: lookback, trades, buys, sells, volume, vwap, change. ' +
      'Rows: this minute, last 5 minutes, last 15 minutes, this hour, session.');
  });

  test('before any press, asks for a grip or a header', async () => {
    await opensRowPart();

    expect(aggregations.told(movedRows, readLine)).toBe('nothing yet. Press a grip or a header.');
  });

  test('before any move, has reported nothing', async () => {
    await opensRowPart();

    expect(aggregations.told(movedRows, reportLine)).toBe('nothing yet');
  });

  test('while a row is held by its grip, tells where the rows start and how tall they are', async () => {
    await opensRowPart();

    await aggregations.mouseButtonOnGrip(1).press();

    expect(aggregations.told(movedRows, readLine)).toMatch(/^the rows start /);
  });

  test('while a header is held, tells where the table starts and how wide its columns are', async () => {
    await opensRowPart();

    await aggregations.mouseButtonOn('trades').press();

    expect(aggregations.told(movedRows, readLine)).toMatch(/^the table starts /);
  });

  test('after session is moved to the top, reports where it landed', async () => {
    await opensRowPart();

    await aggregations.moveRowByKey(5, '{ArrowUp}{ArrowUp}{ArrowUp}{ArrowUp}');

    expect(aggregations.told(movedRows, reportLine)).toBe('session moved to 1 of 5');
  });

  test('in the vanilla world, reports where a row moved on the table that stands in for the frame', async () => {
    await opensVanillaPart('row', movedRows);

    await aggregations.moveRowByKey(5, '{ArrowUp}{ArrowUp}{ArrowUp}{ArrowUp}');

    expect(aggregations.told(movedRows, reportLine)).toBe('session moved to 1 of 5');
  });
});

describe('what the table tells under it on the part Widen a column', () => {
  const opensWidenedPart = async (): Promise<void> => {
    render(<TestApp at={demosAt('tables/resize')}/>);
    await aggregations.framedBy(widenedColumns);
  };

  test('speaks only through the table\'s move report', async () => {
    await opensWidenedPart();

    expect(aggregations.statusesIn(widenedColumns)).toEqual([aggregations.moveReport()]);
  });

  test('before any press, asks for a header', async () => {
    await opensWidenedPart();

    expect(aggregations.told(widenedColumns, readLine)).toBe('nothing yet. Press a header.');
  });

  test('while a row is held by its grip, has measured nothing', async () => {
    await opensWidenedPart();

    await aggregations.mouseButtonOnGrip(1).press();

    expect(aggregations.told(widenedColumns, readLine)).toBe('nothing yet. Press a header.');
  });

  test('while a header is held, tells the sizes read at the grab', async () => {
    await opensWidenedPart();

    await aggregations.mouseButtonOn('trades').press();

    expect(aggregations.told(widenedColumns, readLine)).toMatch(/^the table starts /);
  });
});

describe('the rows told under the table once the reader has moved or ordered them', () => {
  const tradersRows = 'this minute, last 5 minutes, last 15 minutes, this hour, session';

  const filled = async (): Promise<void> => {
    await aggregations.framedBy(orderedRows);
    await waitFor(() => expect(aggregations.tradesIn('this hour')).toBe('4'));
  };

  test('after a row is moved, holds the rows in the order the reader moved them to', async () => {
    render(<TestApp at={demosAt('tables/row', '?demos-world=react')}/>);
    await aggregations.framedBy(movedRows);

    await aggregations.moveRowByKey(5, '{ArrowUp}{ArrowUp}{ArrowUp}{ArrowUp}');

    expect(aggregations.told(movedRows, arrangementLine))
      .toMatch(/\. Rows: session, this minute, last 5 minutes, last 15 minutes, this hour\.$/);
  });

  test('while a measure orders the rows, still holds the trader’s rows', async () => {
    standInTradeHistory.answers(tradeHistoryRows);
    render(<TestApp at={demosAt('tables/menu', '?demos-world=react')}/>);
    await filled();

    await aggregations.sort('volume', 'descending');

    expect(aggregations.told(orderedRows, arrangementLine))
      .toContain(`Rows: ${tradersRows}. Ordered by: volume, descending.`);
  });

  test('while a measure orders the rows, hands the table the rows in that measure’s order', async () => {
    standInTradeHistory.answers(tradeHistoryRows);
    render(<TestApp at={demosAt('tables/menu', '?demos-world=react')}/>);
    await filled();

    await aggregations.sort('volume', 'descending');

    expect(aggregations.told(orderedRows, handedLine))
      .toBe('this hour, session, last 15 minutes, last 5 minutes, this minute.');
  });

  test('once the reader resets the ordering, hands the table the trader’s rows again', async () => {
    standInTradeHistory.answers(tradeHistoryRows);
    render(<TestApp at={demosAt('tables/menu', '?demos-world=react')}/>);
    await filled();
    await aggregations.sort('volume', 'descending');

    await aggregations.resetSort('volume');

    expect(aggregations.told(orderedRows, handedLine)).toBe(`${tradersRows}.`);
  });

  test('once the reader resets the ordering, holds no measure', async () => {
    standInTradeHistory.answers(tradeHistoryRows);
    render(<TestApp at={demosAt('tables/menu', '?demos-world=react')}/>);
    await filled();
    await aggregations.sort('volume', 'descending');

    await aggregations.resetSort('volume');

    expect(aggregations.told(orderedRows, arrangementLine)).toMatch(/Ordered by: no measure\.$/);
  });
});
