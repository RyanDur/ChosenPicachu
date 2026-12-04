import {screen, within} from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import {exhibitReads} from './exhibit-reads';

type Step = '1 · The page' | '2 · A context inside' | '3 · The list inside' | '4 · The list outside';

const named = {name: 'A context inside a context'};

export const contextInside = {
  find: (): Promise<HTMLElement> => screen.findByRole('region', named),
  query: (): HTMLElement | null => screen.queryByRole('region', named),
  stepsTo: async (step: Step): Promise<void> =>
    userEvent.click(within(within(await screen.findByRole('region', named)).getByRole('group', {name: 'Step'}))
      .getByRole('radio', {name: step})),
  marks: async (): Promise<HTMLElement[]> => {
    const region = await screen.findByRole('region', named);
    return [...exhibitReads.htmlSamples(region), ...exhibitReads.cssSamples(region)]
      .flatMap(sample => within(sample).queryAllByRole('mark'));
  }
};
