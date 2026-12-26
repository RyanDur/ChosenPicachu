import {boardFocus} from '../boardFocus';

describe('the focus sent to a square on the board', () => {
  const sent = boardFocus.reduce(boardFocus.initial, boardFocus.sent({square: 'e4'}));

  test('should send the focus to the square', () => {
    expect(boardFocus.on(sent, 'e4').takesTheFocus()).toBe(true);
  });

  test('should not pull the focus back once it has come in, when the square draws again', () => {
    expect(boardFocus.on(boardFocus.reduce(sent, boardFocus.focusCameIn()), 'e4').takesTheFocus()).toBe(false);
  });
});
