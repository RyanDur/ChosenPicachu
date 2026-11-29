import {screen, within} from '@testing-library/react';
import userEvent from '@testing-library/user-event';

export const dragSortTab = {
  exhibit: (): Promise<HTMLElement> => screen.findByRole('region', {name: 'Three items to put in order'}),
  whatTheUserAskedFor: (): Promise<HTMLElement> => screen.findByRole('region', {name: 'What the user asked for'}),
  beforeWeBuild: (): Promise<HTMLElement> => screen.findByRole('region', {name: 'Before we build'}),
  cluesIn: (holder: HTMLElement): string[] => within(holder).getAllByRole('term').map(({textContent}) => textContent ?? ''),
  quotes: (): HTMLElement[] => screen.getAllByText(/^These priorities are mine/),
  recipe: (): Promise<HTMLElement> => screen.findByRole('region', {name: 'build the native drag sort yourself'}),
  press: async (holder: HTMLElement, told: RegExp): Promise<void> => userEvent.click(within(holder).getByText(told)),
  chooseIn: async (holder: HTMLElement, name: string): Promise<void> => userEvent.click(within(holder).getByRole('radio', {name}))
};
