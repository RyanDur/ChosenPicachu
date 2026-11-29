import {screen, within} from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import {computeAccessibleName} from 'dom-accessibility-api';

const named = {name: 'What card A wears'};

const wears = (exhibit: HTMLElement): HTMLElement => within(exhibit).getByRole('group', {name: 'Card A wears'});

const wear = (exhibit: HTMLElement, worn: string): HTMLElement => within(wears(exhibit)).getByRole('radio', {name: worn});

const cssSample = (exhibit: HTMLElement): HTMLElement => within(exhibit).getAllByRole('figure')
  .filter(shown => (shown.textContent ?? '').startsWith('CSS'))[0];

export const cardAWears = {
  find: (): Promise<HTMLElement> => screen.findByRole('region', named),
  query: (): HTMLElement | null => screen.queryByRole('region', named),
  wearsOffered: (exhibit: HTMLElement): string[] =>
    within(wears(exhibit)).getAllByRole('radio').map(choice => computeAccessibleName(choice)),
  wear,
  putOn: async (exhibit: HTMLElement, worn: string): Promise<void> => userEvent.click(wear(exhibit, worn)),
  markedRules: (exhibit: HTMLElement): string[] => within(cssSample(exhibit)).queryAllByRole('mark')
    .map(({textContent}) => (textContent ?? '').trim())
};
