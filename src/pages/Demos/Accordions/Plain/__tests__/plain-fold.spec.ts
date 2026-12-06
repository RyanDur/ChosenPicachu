import {plainFold} from '../plain-fold';
import {plainFoldChange} from '../plain-fold-change';

describe('the plain fold', () => {
  test('should take the height its page grew to', () => {
    const grown = plainFold.reduce(plainFold.initial, plainFoldChange.grown(320));

    expect(grown.height).toBe(320);
  });
});
