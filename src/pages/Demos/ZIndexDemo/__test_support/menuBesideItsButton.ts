import {screen, within} from '@testing-library/react';
import userEvent from '@testing-library/user-event';

const exhibitRegion = (): Promise<HTMLElement> => screen.findByRole('region', {name: 'The menu, beside its button'});

const step = async (named: string): Promise<HTMLElement> =>
  within(within(await exhibitRegion()).getByRole('group', {name: 'Build the menu'})).getByRole('radio', {name: named});

export const menuBesideItsButton = {
  step,
  stepsTo: async (named: string): Promise<void> => userEvent.click(await step(named)),
  whatTheListDid: async (): Promise<HTMLElement> =>
    within(await exhibitRegion()).getByRole('status', {name: 'what the list did'}),
  markedRules: async (): Promise<string[]> => {
    const [css] = within(await exhibitRegion()).getAllByRole('figure')
      .filter(sample => (sample.textContent ?? '').startsWith('CSS'));
    return within(css).queryAllByRole('mark').map(({textContent}) => (textContent ?? '').trim());
  }
};
