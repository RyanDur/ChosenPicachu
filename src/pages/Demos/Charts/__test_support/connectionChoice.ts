import {within} from '@testing-library/react';
import userEvent from '@testing-library/user-event';

const nextMessage = (region: HTMLElement): HTMLElement =>
  within(region).getByRole('button', {name: 'bring the next message'});

export const connectionChoice = {
  nextMessage,
  bringTheNextMessage: async (region: HTMLElement, times: number): Promise<void> => {
    const bring = nextMessage(region);
    await [...Array(times).keys()].reduce(async (brought: Promise<void>) => {
      await brought;
      await userEvent.click(bring);
    }, Promise.resolve());
  }
};
