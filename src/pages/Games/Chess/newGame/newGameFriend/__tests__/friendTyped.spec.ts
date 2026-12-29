import {friendTyped} from '../friendTyped';

describe('a friend typed while the field writes the address', () => {
  const typedOver = [friendTyped.changedTo({name: 'iris'}), friendTyped.written({name: 'iris'}), friendTyped.changedTo({name: 'iris_'})]
    .reduce(friendTyped.reduce, friendTyped.initial('first'));

  test('should be kept when the address brings the name written from it', () => {
    expect(friendTyped.reduce(typedOver, friendTyped.addressChanged({visit: 'next', written: 'iris'})).unwritten).toBe('iris_');
  });

  test('should go when the address brings another name', () => {
    expect(friendTyped.reduce(typedOver, friendTyped.addressChanged({visit: 'back', written: ''})).unwritten).toBeUndefined();
  });
});
