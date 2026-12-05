import {screen, within} from '@testing-library/react';
import userEvent from '@testing-library/user-event';

const theChoice = (): Promise<HTMLElement> => screen.findByRole('group', {name: 'The numbers'});

export const numbersChoice = {
  shown: async (): Promise<string> =>
    within(await theChoice()).getByRole('status', {name: 'the numbers shown'}).textContent ?? '',
  showOtherNumbers: async (): Promise<void> =>
    userEvent.click(within(await theChoice()).getByRole('button', {name: 'show other numbers'}))
};
