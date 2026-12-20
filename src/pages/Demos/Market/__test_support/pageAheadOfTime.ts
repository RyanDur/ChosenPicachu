import {screen} from '@testing-library/react';
import userEvent from '@testing-library/user-event';

const asked = 'take over the page';

export const pageAheadOfTime = {
  asked,
  isTakenOver: async (): Promise<void> => userEvent.click(screen.getByRole('button', {name: asked}))
};
