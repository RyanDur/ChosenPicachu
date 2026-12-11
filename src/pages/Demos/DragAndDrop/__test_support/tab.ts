import {screen, within} from '@testing-library/react';

export const dragSortTab = {
  theItemThatLifts: (): Promise<HTMLElement> => screen.findByRole('region', {name: 'The item that lifts'}),
  whatTheUserAskedFor: (): Promise<HTMLElement> => screen.findByRole('region', {name: 'What the user asked for'}),
  paragraphsStarting: (starts: RegExp[]): HTMLElement[] => starts.map(start => screen.getByText(start)),
  lastParagraphIn: (holder: HTMLElement): string => {
    const paragraphs = within(holder).getAllByRole('paragraph');
    return paragraphs[paragraphs.length - 1].textContent ?? '';
  },
  quotedBy: (holder: HTMLElement, by: string): HTMLElement => within(holder).getByRole('figure', {name: by}),
  cluesIn: (holder: HTMLElement): string[] => within(holder).getAllByRole('term').map(({textContent}) => textContent ?? ''),
  timesSaid: (phrase: string): number => screen.queryAllByText(phrase).length,
  quotes: (): HTMLElement[] => screen.getAllByText(/^These priorities are mine/)
};
