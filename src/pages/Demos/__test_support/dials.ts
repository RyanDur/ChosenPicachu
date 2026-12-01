import {screen, within} from '@testing-library/react';
import userEvent from '@testing-library/user-event';

const option = async (dial: string, words: string): Promise<HTMLElement> => {
  const [first] = await screen.findAllByRole('group', {name: dial});
  return within(first).getByRole('radio', {name: words});
};

export const dials = {
  option,
  choose: async (dial: string, words: string): Promise<void> => userEvent.click(await option(dial, words))
};
