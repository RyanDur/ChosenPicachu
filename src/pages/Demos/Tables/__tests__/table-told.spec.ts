import {tableTold} from '../table-told';

describe('what was measured at the grab, told', () => {
  test('rounds the table’s left and each width to whole pixels, in the order the columns had at the grab', () => {
    const atTheGrab = {
      left: 31.6, top: 0, width: 600, height: 200,
      columnWidths: {lookback: 120.4, buys: 79.5, trades: 80.2},
      rowHeights: {}
    };

    expect(tableTold.measured(atTheGrab)).toBe(
      'the table starts 32px from the left, and its columns are 120, 80, 80px wide. Nothing has been measured since.');
  });
});
