import {numberWords} from '../numberWords';

test('should spell a count under a hundred out in words', () => {
  expect(numberWords.of(24)).toBe('twenty-four');
});

test('should write a count of a hundred or more in digits', () => {
  expect(numberWords.of(100)).toBe('100');
});
