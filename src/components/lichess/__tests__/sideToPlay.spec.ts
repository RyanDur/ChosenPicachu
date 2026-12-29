import {sideToPlay} from '../sideToPlay';

const drawing = (byte: number) => ({getRandomValues: <T extends ArrayBufferView | null>(bytes: T): T => {
  if (bytes instanceof Uint8Array) bytes.fill(byte);
  return bytes;
}});

describe('the side a player gets against the computer', () => {
  test('should be white when they ask for it', () => {
    expect(sideToPlay.from('white', drawing(1))).toBe('white');
  });

  test('should be black when they ask for it', () => {
    expect(sideToPlay.from('black', drawing(0))).toBe('black');
  });

  test('should be white when either will do and the draw is even', () => {
    expect(sideToPlay.from('either', drawing(0))).toBe('white');
  });

  test('should be black when either will do and the draw is odd', () => {
    expect(sideToPlay.from('either', drawing(1))).toBe('black');
  });
});
