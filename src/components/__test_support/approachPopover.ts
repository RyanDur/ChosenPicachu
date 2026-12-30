import {screen} from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import {heldClock} from '@__test_support/heldClock';

const mouseRestWaitMilliseconds = 200;

const move = (): HTMLElement => screen.getByRole('button', {name: 'Nf3'});

const mouseCrosses = async (): Promise<void> => {
  await userEvent.hover(move());
  await userEvent.unhover(move());
};

export const approachPopover = {
  inWords: 'Knight to King’s Bishop three',
  words: (): HTMLElement | null => screen.queryByText(approachPopover.inWords),
  mouseRests: async (): Promise<void> => userEvent.hover(move()),
  mouseLeaves: async (): Promise<void> => userEvent.unhover(move()),
  mouseCrosses,
  presses: async (): Promise<void> => userEvent.click(move()),
  pressesTab: async (): Promise<void> => userEvent.tab(),
  untilItWouldHaveShown: (): Promise<void> => heldClock.moves(mouseRestWaitMilliseconds)
};
