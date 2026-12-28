import {within} from '@testing-library/react';
import userEvent from '@testing-library/user-event';

export const connectionChoice = {
  bringTheNextMessage: async (region: HTMLElement, times: number): Promise<void> => {
    const bring = within(region).getByRole('button', {name: 'bring the next message'});
    await [...Array(times).keys()].reduce(async (brought: Promise<void>) => {
      await brought;
      await userEvent.click(bring);
    }, Promise.resolve());
  }
};
