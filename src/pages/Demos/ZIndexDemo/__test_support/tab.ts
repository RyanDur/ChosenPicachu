import {screen, within} from '@testing-library/react';
import userEvent from '@testing-library/user-event';

const sizeLine = /^Eight parts$/;

export const zIndexTab = {
  opening: (): Promise<HTMLElement> => screen.findByText(/^A z-index moves a box/),
  leadIn: (): Promise<HTMLElement> => screen.findByText(/^We are going to build this site’s banner/),
  afterThePile: (): Promise<HTMLElement> => screen.findByText(/^The pile is one stacking context\./),
  byTheEnd: (): Promise<HTMLElement> => screen.findByText(/^By the end you can say/),
  size: (): Promise<HTMLElement> => screen.findByText(sizeLine),
  findFeatureStories: (): Promise<HTMLElement> => screen.findByRole('region', {name: 'Let’s build this feature'}),
  choose: async (controls: HTMLElement, dial: string, option: string): Promise<void> =>
    userEvent.click(within(within(controls).getByRole('group', {name: dial})).getByRole('radio', {name: option})),
  place: (): Promise<HTMLElement> => screen.findByText(/part \d+ of \d+/)
};
