import {screen, within} from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import {computeAccessibleName} from 'dom-accessibility-api';
import {exhibitSamples} from '@pages/Demos/__test_support';

const named = {name: 'What card A wears'};

const wears = (exhibit: HTMLElement): HTMLElement => within(exhibit).getByRole('group', {name: 'Card A wears'});

const wear = (exhibit: HTMLElement, worn: string): HTMLElement => within(wears(exhibit)).getByRole('radio', {name: worn});

export const contextTriggersExhibit = {
  find: (): Promise<HTMLElement> => screen.findByRole('region', named),
  query: (): HTMLElement | null => screen.queryByRole('region', named),
  wearsOffered: (exhibit: HTMLElement): string[] =>
    within(wears(exhibit)).getAllByRole('radio').map(choice => computeAccessibleName(choice)),
  wear,
  cardA: (exhibit: HTMLElement): HTMLElement => within(exhibit).getByText(/^Card A · /),
  browserStatus: (exhibit: HTMLElement): HTMLElement =>
    within(exhibit).getByRole('status', {name: 'what the browser drew'}),
  putOn: async (exhibit: HTMLElement, worn: string): Promise<void> => userEvent.click(wear(exhibit, worn)),
  markedWords: (exhibit: HTMLElement): string[] =>
    exhibitSamples.markedWords(exhibitSamples.marksIn(exhibitSamples.css(exhibit)))
};
