import {rowsFacts} from '../rowsFacts';

const columns = ['lookback', 'volume'];
const ordered = {held: ['this minute', 'this hour'], handed: ['this hour', 'this minute'],
  orderedBy: {column: 'volume', direction: 'descending' as const}};
const unordered = {held: ['this minute', 'this hour'], handed: ['this minute', 'this hour']};

describe('what the frame tells the page about its rows', () => {
  test('words the arrangement with the measure ordering the rows', () => {
    expect(rowsFacts.arrangementWorded(columns)(ordered)).toBe(
      'columns: lookback, volume. Rows: this minute, this hour. Ordered by: volume, descending.');
  });

  test('words the arrangement as ordered by no measure while none orders the rows', () => {
    expect(rowsFacts.arrangementWorded(columns)(unordered)).toBe(
      'columns: lookback, volume. Rows: this minute, this hour. Ordered by: no measure.');
  });

  test('words the columns and rows it holds, with no ordering', () => {
    expect(rowsFacts.heldWorded(columns)(unordered)).toBe('columns: lookback, volume. Rows: this minute, this hour.');
  });

  test('words the order the read hands the table', () => {
    expect(rowsFacts.handedWorded(ordered)).toBe('this hour, this minute.');
  });

  test('tells two sets of facts alike when they hold, hand and order the rows the same', () => {
    expect(rowsFacts.alike(ordered, {...ordered, handed: ['this hour', 'this minute']})).toBe(true);
  });

  test('tells two sets of facts apart when the rows held differ', () => {
    expect(rowsFacts.alike(unordered, {...unordered, held: ['this hour', 'this minute']})).toBe(false);
  });

  test('tells two sets of facts apart when the rows handed differ', () => {
    expect(rowsFacts.alike(unordered, {...unordered, handed: ['this hour', 'this minute']})).toBe(false);
  });

  test('tells two sets of facts apart when a measure orders only one', () => {
    expect(rowsFacts.alike(unordered, {...unordered, orderedBy: {column: 'volume', direction: 'descending'}})).toBe(false);
  });

  test('tells two sets of facts apart when the measure ordering them runs the other way', () => {
    expect(rowsFacts.alike(ordered, {...ordered, orderedBy: {column: 'volume', direction: 'ascending'}})).toBe(false);
  });
});
