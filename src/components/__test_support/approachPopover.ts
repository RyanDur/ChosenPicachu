import {screen} from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import {heldClock} from '@__test_support/heldClock';

const mouseRestWaitMilliseconds = 200;

const opener = (): HTMLElement => screen.getByRole('button', {name: 'Nf3'});

const mouseCrosses = async (): Promise<void> => {
  await userEvent.hover(opener());
  await userEvent.unhover(opener());
};

const reachedByKeyboard = async (): Promise<void> => {
  await userEvent.tab();
  if (document.activeElement === opener() || document.activeElement === document.body) return;
  return reachedByKeyboard();
};

export const approachPopover = {
  inWords: 'Knight to King’s Bishop three',
  words: (): HTMLElement | null => screen.queryByText(approachPopover.inWords),
  mouseRests: async (): Promise<void> => userEvent.hover(opener()),
  mouseLeaves: async (): Promise<void> => userEvent.unhover(opener()),
  mouseCrosses,
  presses: async (): Promise<void> => userEvent.click(opener()),
  reachedByKeyboard,
  pressesTab: async (): Promise<void> => userEvent.tab(),
  untilItWouldHaveShown: (): Promise<void> => heldClock.moves(mouseRestWaitMilliseconds)
};
