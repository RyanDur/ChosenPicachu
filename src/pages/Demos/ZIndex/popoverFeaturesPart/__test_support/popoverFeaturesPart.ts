import {screen, within} from '@testing-library/react';
import userEvent from '@testing-library/user-event';

export const popoverFeaturesPart = {
  leadIn: (): Promise<HTMLElement> => screen.findByText(/^We are going to build this site’s banner/),
  findFeatureStories: (): Promise<HTMLElement> => screen.findByRole('region', {name: 'Let’s build this feature'}),
  choose: async (controls: HTMLElement, dial: string, option: string): Promise<void> =>
    userEvent.click(within(within(controls).getByRole('group', {name: dial})).getByRole('radio', {name: option}))
};
