import {cells, Measure, Measures} from '@pages/Demos/Market/cells';

const counted = (value: number): Measure => ({display: `${value}`, value});

const thisMinute = (overrides: Partial<Measures>): Measures => ({
  lookback: {display: 'this minute', key: 'minute'},
  trades: counted(1),
  buys: counted(1),
  sells: counted(0),
  volume: counted(1),
  vwap: counted(65000),
  change: counted(0),
  ...overrides
});

describe('a row of totals marked against the row last shown', () => {
  test('should mark a number that rose as up', () => {
    const now = cells.markedAgainst(thisMinute({trades: counted(1)}), thisMinute({trades: counted(2)}));

    expect(now.trades.ticked).toBe('up');
  });

  test('should mark a number that fell as down', () => {
    const now = cells.markedAgainst(thisMinute({vwap: counted(65005)}), thisMinute({vwap: counted(65001)}));

    expect(now.vwap.ticked).toBe('down');
  });

  test('should leave unmarked a number the trade did not change', () => {
    const now = cells.markedAgainst(thisMinute({sells: counted(1)}), thisMinute({sells: counted(1)}));

    expect(now.sells.ticked).toBeUndefined();
  });

  test('should leave unmarked a number whose value held though its words changed', () => {
    const now = cells.markedAgainst(
      thisMinute({change: {display: '-$0.00', value: 0}}),
      thisMinute({change: {display: '+$0.00', value: 0}}));

    expect(now.change.ticked).toBeUndefined();
  });

  test('should leave unmarked a number whose words held though its value moved', () => {
    const now = cells.markedAgainst(
      thisMinute({volume: {display: '12.34', value: 12.341}}),
      thisMinute({volume: {display: '12.34', value: 12.3411}}));

    expect(now.volume.ticked).toBeUndefined();
  });

  test('should leave unmarked a number that had none before the trade', () => {
    const now = cells.markedAgainst(thisMinute({change: {display: '—'}}), thisMinute({change: counted(3)}));

    expect(now.change.ticked).toBeUndefined();
  });
});

describe('a row of totals written for its cells', () => {
  test('should group the thousands of its counts, as the table writes them', () => {
    const row = cells.from({
      lookback: 'session', name: 'session', milliseconds: Number.POSITIVE_INFINITY,
      trades: 4118, buys: 2090, sells: 2028, volume: 1
    });

    expect([row.trades.display, row.buys.display, row.sells.display]).toEqual(['4,118', '2,090', '2,028']);
  });
});
