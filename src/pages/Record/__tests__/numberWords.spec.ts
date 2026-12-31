import {numberWords} from '../numberWords';

test('should spell a count under a hundred out in words', () => {
  expect(numberWords.of(24).orElse('')).toBe('twenty-four');
});

test('should have no words for a count of a hundred or more', () => {
  expect(numberWords.of(100).isNothing).toBe(true);
});
