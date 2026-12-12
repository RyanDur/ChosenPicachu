import {tableState} from '@components/DragSortableTable/model';
import {TableTold, tableTold} from '../table-told';

const arrangement = ['lookback', 'trades', 'buys'];

const heldSince = (columnWidths: Record<string, number>) => ({
  ...tableState.resting,
  drag: {
    axis: 'column' as const, held: 'trades',
    survey: {left: 31.6, top: 0, width: 600, height: 200, columnWidths, rowHeights: {}},
    box: {x: 0, y: 0, width: 80}, origin: {x: 0, y: 0}, drift: {x: 0, y: 0}, orderInHand: arrangement
  }
});

describe('what the table tells the page', () => {
  test('holds the widths measured at the grab in the order the columns had then', () => {
    expect(tableTold.of(arrangement, heldSince({lookback: 120.4, buys: 79.5, trades: 80.2})).measured)
      .toEqual({held: 'column', left: 31.6, widths: [120.4, 79.5, 80.2]});
  });

  test('holds no measure while no header is held', () => {
    expect(tableTold.of(arrangement, tableState.resting)).toEqual({arrangement});
  });

  test('holds the move report as the sentence a screen reader hears', () => {
    expect(tableTold.of(arrangement, {...tableState.resting, report: {about: 'column', name: 'trades', landedAt: 2, outOf: 7}}).report)
      .toBe('trades moved to column 3 of 7');
  });

  test('holds the shares the table holds in the arrangement\'s order', () => {
    expect(tableTold.of(arrangement, {...tableState.resting, widths: {trades: 30.5, buys: 29.5, lookback: 40}}).shares)
      .toEqual([{column: 'lookback', share: 40}, {column: 'trades', share: 30.5}, {column: 'buys', share: 29.5}]);
  });

  test('words each share to two places at most, with the whole they add up to', () => {
    expect(tableTold.said({arrangement, shares: [
      {column: 'lookback', share: 20.304}, {column: 'trades', share: 13.254}, {column: 'buys', share: 66.442}
    ]}).sharesOr('none yet')).toBe('lookback 20.3%, trades 13.25%, buys 66.44%. They add up to 100%.');
  });

  test('words what it was given while no share is held', () => {
    expect(tableTold.said({arrangement}).sharesOr('none yet')).toBe('none yet');
  });

  test('words what was measured in whole pixels', () => {
    expect(tableTold.measured({held: 'column', left: 31.6, widths: [120.4, 79.5, 80.2]})).toBe(
      'the table starts 32px from the left, and its columns are 120, 80, 80px wide. Nothing has been measured since.');
  });

  test('hears what it told, carried as a message', () => {
    const told: TableTold = {
      arrangement, measured: {held: 'row', left: 4, widths: [120, 80, 80]}, report: 'trades moved to column 3 of 7',
      shares: [{column: 'lookback', share: 40}, {column: 'trades', share: 60}]
    };

    expect(tableTold.heard(structuredClone(tableTold.telling(told))).orNull()).toEqual(told);
  });

  test('hears nothing in a message of another kind', () => {
    expect(tableTold.heard({type: 'grown', told: {arrangement}}).orNull()).toBeNull();
  });

  test('hears nothing in a message whose arrangement is not a list of names', () => {
    expect(tableTold.heard({type: 'tableTold', told: {arrangement: [1, 2]}}).orNull()).toBeNull();
  });

  test('hears a message whose shares are not columns with shares, without them', () => {
    expect(tableTold.heard({type: 'tableTold', told: {arrangement, shares: [{column: 'lookback'}]}}).orNull())
      .toEqual({arrangement});
  });

  test('hears a message whose measure names no held axis, without it', () => {
    expect(tableTold.heard({type: 'tableTold', told: {arrangement, measured: {left: 4, widths: [120, 80, 80]}}}).orNull())
      .toEqual({arrangement});
  });
});
