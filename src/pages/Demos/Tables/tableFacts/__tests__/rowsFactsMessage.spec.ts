import {rowsFactsMessage} from '../rowsFactsMessage';

const ordered = {held: ['this minute', 'this hour'], handed: ['this hour', 'this minute'],
  orderedBy: {column: 'volume', direction: 'descending' as const}};
const unordered = {held: ['this minute', 'this hour'], handed: ['this minute', 'this hour']};

describe('the message carrying the frame’s rows to the page', () => {
  test('hears what it tells', () => {
    expect(rowsFactsMessage.heard(structuredClone(rowsFactsMessage.telling(ordered))).orNull()).toEqual(ordered);
  });

  test('hears rows ordered by no measure', () => {
    expect(rowsFactsMessage.heard(structuredClone(rowsFactsMessage.telling(unordered))).orNull()).toEqual(unordered);
  });

  test('hears nothing in a message whose ordering goes neither way', () => {
    expect(rowsFactsMessage.heard({type: 'rowsFacts', facts: {...unordered, orderedBy: {column: 'volume', direction: 'up'}}})
      .orNull()).toBeNull();
  });

  test('hears nothing in a message of another kind', () => {
    expect(rowsFactsMessage.heard({type: 'tableFacts', facts: unordered}).orNull()).toBeNull();
  });

  test('hears nothing in a message whose rows are not a list of names', () => {
    expect(rowsFactsMessage.heard({type: 'rowsFacts', facts: {held: [1, 2], handed: []}}).orNull()).toBeNull();
  });
});
