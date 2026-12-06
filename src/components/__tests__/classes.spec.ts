import {classes} from '@components/classes';

describe('classes', () => {
  test('should join the class names it is given with single spaces', () => {
    expect(classes.of('item', 'hairline-outline', 'lifted')).toBe('item hairline-outline lifted');
  });

  test('should drop a class whose condition is false', () => {
    expect(classes.of('item', false)).toBe('item');
  });

  test('should drop a class name that was not given', () => {
    expect(classes.of('item', undefined)).toBe('item');
  });

  test('should drop an empty class name', () => {
    expect(classes.of('', 'item')).toBe('item');
  });

  test('should trim the space around the ends', () => {
    expect(classes.of(' item ')).toBe('item');
  });
});
