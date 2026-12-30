import {screen} from '@testing-library/react';
import userEvent from '@testing-library/user-event';

const buttonName = 'take over the page';

export const pageTakeover = {
  buttonName,
  happens: async (): Promise<void> => userEvent.click(screen.getByRole('button', {name: buttonName}))
};
