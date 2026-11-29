import {screen, within} from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import {exhibitReads} from './exhibit-reads';

type Step = '1 · A popover' | '2 · Anchor it' | '3 · A second placement';

const exhibitRegion = (): Promise<HTMLElement> => screen.findByRole('region', {name: 'The menu, beside its button'});

const step = async (named: Step): Promise<HTMLElement> =>
  within(within(await exhibitRegion()).getByRole('group', {name: 'Build the menu'})).getByRole('radio', {name: named});

export const menuBesideItsButton = {
  step,
  stepsTo: async (named: Step): Promise<void> => userEvent.click(await step(named)),
  whatTheListDid: async (): Promise<HTMLElement> => exhibitReads.whatTheListDid(await exhibitRegion()),
  howItGotThere: async (opening: string): Promise<HTMLElement | undefined> =>
    within(await exhibitRegion()).getAllByRole('paragraph')
      .find(({textContent}) => (textContent ?? '').startsWith(opening)),
  cssLines: async (): Promise<string[]> => {
    const [css] = exhibitReads.cssSamples(await exhibitRegion());
    return (within(css).getByRole('code').textContent ?? '').split('\n').map(line => line.trim()).filter(Boolean);
  },
  markedRules: async (): Promise<string[]> => {
    const [css] = exhibitReads.cssSamples(await exhibitRegion());
    return exhibitReads.markedLines(css);
  }
};
