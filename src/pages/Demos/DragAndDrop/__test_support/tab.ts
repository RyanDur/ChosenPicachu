import {screen, within} from '@testing-library/react';
import userEvent from '@testing-library/user-event';

export const dragSortTab = {
  exhibit: (): Promise<HTMLElement> => screen.findByRole('region', {name: 'Three items to put in order'}),
  threeItemsHeading: (): Promise<HTMLElement> =>
    screen.findByRole('heading', {name: 'Three items to put in order', level: 2}),
  whatTheUserAskedFor: (): Promise<HTMLElement> => screen.findByRole('region', {name: 'What the user asked for'}),
  beforeWeBuild: (): Promise<HTMLElement> => screen.findByRole('region', {name: 'Before we build'}),
  paragraphsStarting: (starts: RegExp[]): HTMLElement[] => starts.map(start => screen.getByText(start)),
  lastParagraphIn: (holder: HTMLElement): string => {
    const paragraphs = within(holder).getAllByRole('paragraph');
    return paragraphs[paragraphs.length - 1].textContent ?? '';
  },
  quotedBy: (holder: HTMLElement, by: string): HTMLElement => within(holder).getByRole('figure', {name: by}),
  cluesIn: (holder: HTMLElement): string[] => within(holder).getAllByRole('term').map(({textContent}) => textContent ?? ''),
  timesSaid: (phrase: string): number => screen.queryAllByText(phrase).length,
  quotes: (): HTMLElement[] => screen.getAllByText(/^These priorities are mine/),
  recipe: (): Promise<HTMLElement> => screen.findByRole('region', {name: 'build the native drag sort yourself'}),
  press: async (holder: HTMLElement, told: RegExp): Promise<void> => userEvent.click(within(holder).getByText(told)),
  chooseIn: async (holder: HTMLElement, name: string): Promise<void> => userEvent.click(within(holder).getByRole('radio', {name}))
};
