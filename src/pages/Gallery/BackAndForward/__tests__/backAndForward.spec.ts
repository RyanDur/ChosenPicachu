import {backAndForward} from '../backAndForward';

describe('the times the browser went back or forward', () => {
  test('a Back or a Forward counts one more time', () => {
    const once = backAndForward.reduce(backAndForward.initial, backAndForward.went());

    expect(backAndForward.reduce(once, backAndForward.went())).toBe(2);
  });
});
