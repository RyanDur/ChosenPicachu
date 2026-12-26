import {formRedraws} from '../formRedraws';

const atFirst = formRedraws.startingAt('first');

describe('what makes the gallery forms draw afresh', () => {
  test('a move to a new address counts one more move', () => {
    const moved = formRedraws.reduce(atFirst, formRedraws.moved({locationKey: 'second', replaced: false}));

    expect(moved.moves).toBe(1);
  });

  test('a move that replaces the address counts no move', () => {
    const replaced = formRedraws.reduce(atFirst, formRedraws.moved({locationKey: 'second', replaced: true}));

    expect(replaced.moves).toBe(0);
  });

  test('the same address drawn again counts no move', () => {
    const again = formRedraws.reduce(atFirst, formRedraws.moved({locationKey: 'first', replaced: false}));

    expect(again.moves).toBe(0);
  });

  test('a Back or a Forward counts one more time', () => {
    const once = formRedraws.reduce(atFirst, formRedraws.went());

    expect(formRedraws.reduce(once, formRedraws.went()).backOrForward).toBe(2);
  });
});
