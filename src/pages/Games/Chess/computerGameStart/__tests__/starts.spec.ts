import {starts} from '../starts';

describe('what a start says', () => {
  test('should be what it said before the press when nobody was signed in', () => {
    const start = starts.reduce(starts.initial, starts.failed({why: 'signedOut'}));

    expect(starts.said(start)).toBe(starts.said(starts.initial));
  });
});
