import {rowsTold} from '../rows-told';

const columns = ['lookback', 'volume'];
const ordered = {held: ['this minute', 'this hour'], handed: ['this hour', 'this minute'],
  orderedBy: {column: 'volume', direction: 'descending' as const}};
const unordered = {held: ['this minute', 'this hour'], handed: ['this minute', 'this hour']};

describe('what the frame tells the page about its rows', () => {
  test('words the arrangement with the measure ordering the rows', () => {
    expect(rowsTold.held(columns)(ordered)).toBe(
      'columns: lookback, volume. Rows: this minute, this hour. Ordered by: volume, descending.');
  });

  test('words the arrangement as ordered by no measure while none orders the rows', () => {
    expect(rowsTold.held(columns)(unordered)).toBe(
      'columns: lookback, volume. Rows: this minute, this hour. Ordered by: no measure.');
  });

  test('words the order the read hands the table', () => {
    expect(rowsTold.handed(ordered)).toBe('this hour, this minute.');
  });
});
