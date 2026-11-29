import {screen, within} from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import {computeAccessibleName} from 'dom-accessibility-api';
import {exhibitReads} from './exhibit-reads';

const named = {name: 'What card A wears'};

const wears = (exhibit: HTMLElement): HTMLElement => within(exhibit).getByRole('group', {name: 'Card A wears'});

const wear = (exhibit: HTMLElement, worn: string): HTMLElement => within(wears(exhibit)).getByRole('radio', {name: worn});

export const cardAWears = {
  find: (): Promise<HTMLElement> => screen.findByRole('region', named),
  query: (): HTMLElement | null => screen.queryByRole('region', named),
  wearsOffered: (exhibit: HTMLElement): string[] =>
    within(wears(exhibit)).getAllByRole('radio').map(choice => computeAccessibleName(choice)),
  wear,
  putOn: async (exhibit: HTMLElement, worn: string): Promise<void> => userEvent.click(wear(exhibit, worn)),
  markedRules: (exhibit: HTMLElement): string[] => {
    const [css] = exhibitReads.cssSamples(exhibit);
    return exhibitReads.markedLines(css);
  }
};
