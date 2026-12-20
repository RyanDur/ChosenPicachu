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

  test('should be white or black, by chance, when either will do', () => {
    expect([0, 1].map(byte => sideToPlay.from('either', drawing(byte)))).toEqual(['white', 'black']);
  });
});
