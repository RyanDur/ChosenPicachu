import {screen, within} from '@testing-library/react';
import userEvent from '@testing-library/user-event';

const standingIn = (stack: HTMLElement): HTMLElement[] =>
  within(stack).queryAllByRole('button', {name: /^dismiss /});

export const siteBanners = {
  stack: (): Promise<HTMLElement> => screen.findByRole('alert'),
  standingIn,
  raiser: (): Promise<HTMLElement> => screen.findByRole('button', {name: 'Raise a banner'}),
  raisesHere: async (): Promise<void> => userEvent.click(await screen.findByRole('button', {name: 'Raise a banner'})),
  raise: async (): Promise<void> => userEvent.click(within(
    await screen.findByRole('region', {name: 'build the banners yourself'})
  ).getByRole('button', {name: 'Raise a banner'}))
};
