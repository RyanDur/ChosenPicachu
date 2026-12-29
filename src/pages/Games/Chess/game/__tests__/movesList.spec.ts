import {movesList} from '../movesList';

describe('the moves list hearing a focus come in', () => {
  const sent = movesList.reduce(movesList.initial, movesList.sent({at: 2}));

  test('should stay as it is when no move was sent the focus', () => {
    const list = movesList.initial;

    expect(movesList.reduce(list, movesList.focusCameIn())).toBe(list);
  });

  test('should stay as it is once the focus sent to a move has arrived', () => {
    const arrived = movesList.reduce(sent, movesList.focusCameIn());

    expect(movesList.reduce(arrived, movesList.focusCameIn())).toBe(arrived);
  });

  test('should let the move sent the focus give it up once it arrives', () => {
    expect(movesList.on(movesList.reduce(sent, movesList.focusCameIn()), 2).takesTheFocus()).toBe(false);
  });
});
