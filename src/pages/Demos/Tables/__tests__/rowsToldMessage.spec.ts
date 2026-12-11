import {rowsToldMessage} from '../rowsToldMessage';

const ordered = {held: ['this minute', 'this hour'], handed: ['this hour', 'this minute'],
  orderedBy: {column: 'volume', direction: 'descending' as const}};
const unordered = {held: ['this minute', 'this hour'], handed: ['this minute', 'this hour']};

describe('the message carrying the frame’s rows to the page', () => {
  test('hears what it told', () => {
    expect(rowsToldMessage.heard(structuredClone(rowsToldMessage.telling(ordered))).orNull()).toEqual(ordered);
  });

  test('hears rows ordered by no measure', () => {
    expect(rowsToldMessage.heard(structuredClone(rowsToldMessage.telling(unordered))).orNull()).toEqual(unordered);
  });

  test('hears nothing in a message whose ordering goes neither way', () => {
    expect(rowsToldMessage.heard({type: 'rowsTold', told: {...unordered, orderedBy: {column: 'volume', direction: 'up'}}})
      .orNull()).toBeNull();
  });

  test('hears nothing in a message of another kind', () => {
    expect(rowsToldMessage.heard({type: 'tableTold', told: unordered}).orNull()).toBeNull();
  });

  test('hears nothing in a message whose rows are not a list of names', () => {
    expect(rowsToldMessage.heard({type: 'rowsTold', told: {held: [1, 2], handed: []}}).orNull()).toBeNull();
  });
});
