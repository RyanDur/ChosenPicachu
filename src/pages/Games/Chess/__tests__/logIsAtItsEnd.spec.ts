import {logIsAtItsEnd} from '../logIsAtItsEnd';

describe('where a chat log stands', () => {
  test('should be at its end when it is scrolled to 0', () => {
    expect(logIsAtItsEnd(0)).toBe(true);
  });

  test('should be at its end when a zoomed view leaves it a fraction short of 0', () => {
    expect(logIsAtItsEnd(-0.5)).toBe(true);
  });

  test('should be back from its end once it is scrolled a whole pixel back', () => {
    expect(logIsAtItsEnd(-1)).toBe(false);
  });
});
