import {movesFocus} from '../movesFocus';

describe('the moves list hearing a focus come in', () => {
  const sent = movesFocus.reduce(movesFocus.initial, movesFocus.sent({at: 2}));

  test('should stay as it is when no move was sent the focus', () => {
    const focus = movesFocus.initial;

    expect(movesFocus.reduce(focus, movesFocus.cameIn())).toBe(focus);
  });

  test('should stay as it is once the focus sent to a move has arrived', () => {
    const arrived = movesFocus.reduce(sent, movesFocus.cameIn());

    expect(movesFocus.reduce(arrived, movesFocus.cameIn())).toBe(arrived);
  });

  test('should let the move sent the focus give it up once it arrives', () => {
    expect(movesFocus.on(movesFocus.reduce(sent, movesFocus.cameIn()), 2).takesTheFocus()).toBe(false);
  });
});
