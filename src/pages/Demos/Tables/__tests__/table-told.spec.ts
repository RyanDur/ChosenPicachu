import {tableState} from '@components/DragSortableTable/model';
import {tableTold} from '../table-told';

const arrangement = ['lookback', 'trades', 'buys'];

const heldSince = (columnWidths: Record<string, number>) => ({
  ...tableState.resting,
  drag: {
    axis: 'column' as const, held: 'trades',
    survey: {left: 213.2, inset: 24.4, top: 0, width: 600, height: 200, columnWidths, rowHeights: {}},
    box: {x: 0, y: 0, width: 80}, origin: {x: 0, y: 0}, drift: {x: 0, y: 0}, orderInHand: arrangement
  }
});

describe('what the table tells the page', () => {
  test('holds the widths measured at the grab in the order the columns had then, and the table’s inset from its section', () => {
    expect(tableTold.of(arrangement, heldSince({lookback: 120.4, buys: 79.5, trades: 80.2})).measured)
      .toEqual({left: 24.4, widths: [120.4, 79.5, 80.2]});
  });

  test('holds no measure while no header is held', () => {
    expect(tableTold.of(arrangement, tableState.resting)).toEqual({arrangement});
  });

  test('holds the move report as the sentence a screen reader hears', () => {
    expect(tableTold.of(arrangement, {...tableState.resting, report: {about: 'column', name: 'trades', landedAt: 2, outOf: 7}}).report)
      .toBe('trades moved to column 3 of 7');
  });

  test('words what was measured in whole pixels', () => {
    expect(tableTold.measured({left: 31.6, widths: [120.4, 79.5, 80.2]})).toBe(
      'the table starts 32px from the left, and its columns are 120, 80, 80px wide. Nothing has been measured since.');
  });

  test('hears what it told, carried as a message', () => {
    const told = {arrangement, measured: {left: 4, widths: [120, 80, 80]}, report: 'trades moved to column 3 of 7'};

    expect(tableTold.heard(structuredClone(tableTold.telling(told))).orNull()).toEqual(told);
  });

  test('hears nothing in a message of another kind', () => {
    expect(tableTold.heard({type: 'grown', told: {arrangement}}).orNull()).toBeNull();
  });

  test('hears nothing in a message whose arrangement is not a list of names', () => {
    expect(tableTold.heard({type: 'tableTold', told: {arrangement: [1, 2]}}).orNull()).toBeNull();
  });
});
