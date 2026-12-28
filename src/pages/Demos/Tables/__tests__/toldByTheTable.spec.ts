import {tableState} from '@components/DragSortableTable/model';
import {TableTold, toldByTheTable} from '../toldByTheTable';

const arrangement = ['lookback', 'trades', 'buys'];

const heldSince = (columnWidths: Record<string, number>) => ({
  ...tableState.resting,
  drag: {
    type: 'column' as const, held: 'trades',
    survey: {left: 31.6, top: 0, width: 600, height: 200, columnWidths, rowHeights: {}},
    stoodAt: 0, origin: {x: 0, y: 0}, drift: {x: 0, y: 0}, orderInHand: arrangement
  }
});

const rowHeldSince = (rowHeights: Record<string, number>) => ({
  ...tableState.resting,
  drag: {
    type: 'row' as const, held: 'session',
    survey: {left: 31.6, top: 10.5, width: 600, height: 200, columnWidths: {lookback: 120.4}, rowHeights},
    stoodAt: 0, origin: {x: 0, y: 0}, drift: {x: 0, y: 0}
  }
});

describe('what the table tells the page', () => {
  test('holds the widths measured at the grab in the order the columns had then', () => {
    expect(toldByTheTable.of(arrangement, heldSince({lookback: 120.4, buys: 79.5, trades: 80.2})).measured)
      .toEqual({type: 'column', left: 31.6, widths: [120.4, 79.5, 80.2]});
  });

  test('holds where the first row started and each row’s height, in the order the rows had at the grab', () => {
    expect(toldByTheTable.of(arrangement, rowHeldSince({session: 40, hour: 39.5, minute: 40.5})).measured)
      .toEqual({type: 'row', top: 90.5, heights: [40, 39.5, 40.5]});
  });

  test('holds no measure while no header is held', () => {
    expect(toldByTheTable.of(arrangement, tableState.resting)).toEqual({arrangement});
  });

  test('holds the move report as the sentence a screen reader hears', () => {
    expect(toldByTheTable.of(arrangement, {...tableState.resting, report: {type: 'column', name: 'trades', landedAt: 2, outOf: 7}}).report)
      .toBe('trades moved to column 3 of 7');
  });

  test('holds the shares the table holds in the arrangement\'s order', () => {
    const widths = {trades: 30.5, buys: 29.5, lookback: 40};
    expect(toldByTheTable.of(arrangement, {...tableState.resting, widths}).shares)
      .toEqual([{column: 'lookback', share: 40}, {column: 'trades', share: 30.5}, {column: 'buys', share: 29.5}]);
  });

  test('words each share to two places at most, with the whole they add up to', () => {
    expect(toldByTheTable.said({arrangement, shares: [
      {column: 'lookback', share: 20.304}, {column: 'trades', share: 13.254}, {column: 'buys', share: 66.442}
    ]}).sharesOr('none yet')).toBe('lookback 20.3%, trades 13.25%, buys 66.44%. They add up to 100%.');
  });

  test('words what it was given while no share is held', () => {
    expect(toldByTheTable.said({arrangement}).sharesOr('none yet')).toBe('none yet');
  });

  test('words what a row grab measured in whole pixels', () => {
    expect(toldByTheTable.measured({type: 'row', top: 90.2, heights: [40, 39.4, 40.6]})).toBe(
      'the rows start 90px from the top, and they are 40, 39, 41px tall. The drag takes no more measurements.');
  });

  test('words what a column grab measured in whole pixels', () => {
    expect(toldByTheTable.measured({type: 'column', left: 31.6, widths: [120.4, 79.5, 80.2]})).toBe(
      'the table starts 32px from the left, and its columns are 120, 80, 80px wide. The drag takes no more measurements.');
  });

  test('hears what it told, carried as a message', () => {
    const told: TableTold = {
      arrangement, measured: {type: 'column', left: 4, widths: [120, 80, 80]}, report: 'trades moved to column 3 of 7',
      shares: [{column: 'lookback', share: 40}, {column: 'trades', share: 60}]
    };

    expect(toldByTheTable.heard(structuredClone(toldByTheTable.telling(told))).orNull()).toEqual(told);
  });

  test('hears a row grab it told, carried as a message', () => {
    const told: TableTold = {arrangement, measured: {type: 'row', top: 90, heights: [40, 39, 41]}};

    expect(toldByTheTable.heard(structuredClone(toldByTheTable.telling(told))).orNull()).toEqual(told);
  });

  test('hears a message whose row grab carries widths in place of heights, without the measure', () => {
    const told = {arrangement, measured: {type: 'row', left: 4, widths: [120]}};

    expect(toldByTheTable.heard({type: 'tableTold', told}).orNull()).toEqual({arrangement});
  });

  test('hears only what a row grab measures, though the message says more', () => {
    const measured = {type: 'row', top: 90, heights: [40, 39], left: 12, widths: [100]};

    const heard = toldByTheTable.heard({type: 'tableTold', told: {arrangement: ['lookback'], measured}});

    expect(heard.map(told => told.measured).orNull()).toEqual({type: 'row', top: 90, heights: [40, 39]});
  });

  test('hears nothing in a message of another kind', () => {
    expect(toldByTheTable.heard({type: 'grown', told: {arrangement}}).orNull()).toBeNull();
  });

  test('hears nothing in a message whose arrangement is not a list of names', () => {
    expect(toldByTheTable.heard({type: 'tableTold', told: {arrangement: [1, 2]}}).orNull()).toBeNull();
  });

  test('hears a message whose shares are not columns with shares, without them', () => {
    expect(toldByTheTable.heard({type: 'tableTold', told: {arrangement, shares: [{column: 'lookback'}]}}).orNull())
      .toEqual({arrangement});
  });

  test('hears a message whose measure names no axis, without it', () => {
    expect(toldByTheTable.heard({type: 'tableTold', told: {arrangement, measured: {left: 4, widths: [120, 80, 80]}}}).orNull())
      .toEqual({arrangement});
  });
});
