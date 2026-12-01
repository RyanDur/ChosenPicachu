import {screen, within} from '@testing-library/react';
import userEvent from '@testing-library/user-event';

const choice = async (dial: string, words: string): Promise<HTMLElement> => {
  const [first] = await screen.findAllByRole('group', {name: dial});
  return within(first).getByRole('radio', {name: words});
};

export const dials = {
  choice,
  choose: async (dial: string, words: string): Promise<void> => userEvent.click(await choice(dial, words))
};
