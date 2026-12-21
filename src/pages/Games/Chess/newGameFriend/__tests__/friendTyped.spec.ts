import {friendTyped} from '../friendTyped';

describe('a friend typed while the field writes the address', () => {
  const typedOver = [friendTyped.changedTo('iris'), friendTyped.written('iris'), friendTyped.changedTo('iris_')]
    .reduce(friendTyped.reduce, friendTyped.initial('first'));

  test('should be kept when the address brings the name written from it', () => {
    expect(friendTyped.reduce(typedOver, friendTyped.addressChanged('next', 'iris')).unwritten).toBe('iris_');
  });

  test('should go when the address brings another name', () => {
    expect(friendTyped.reduce(typedOver, friendTyped.addressChanged('back', '')).unwritten).toBeUndefined();
  });
});
