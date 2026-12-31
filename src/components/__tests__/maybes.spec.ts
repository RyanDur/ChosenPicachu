import {maybe, nothing, some} from '@ryandur/sand';
import {maybes} from '@components/maybes';

describe('the values a list of maybes holds', () => {
  test('should keep each value there is, in order, and leave out what is nothing', () => {
    expect(maybes.valuesIn([some('knight'), nothing(), some('rook')])).toEqual(['knight', 'rook']);
  });

  test('should keep a value that is itself a list whole', () => {
    expect(maybes.valuesIn([some(['e2', 'e4'])])).toEqual([['e2', 'e4']]);
  });

  test('should hold nothing when every one is nothing', () => {
    expect(maybes.valuesIn([maybe<string>(), maybe<string>()])).toEqual([]);
  });
});
