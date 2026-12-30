import {screen, within} from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import {exhibitSamples} from '@pages/Demos/__test_support';

type Step = '1 · The page' | '2 · A context inside' | '3 · The list inside' | '4 · The list outside';

const named = {name: 'A context inside a context'};

export const nestedContextExhibit = {
  find: (): Promise<HTMLElement> => screen.findByRole('region', named),
  query: (): HTMLElement | null => screen.queryByRole('region', named),
  step: async (step: Step): Promise<HTMLElement> =>
    within(within(await screen.findByRole('region', named)).getByRole('group', {name: 'Step'}))
      .getByRole('radio', {name: step}),
  stepsTo: async (step: Step): Promise<void> =>
    userEvent.click(within(within(await screen.findByRole('region', named)).getByRole('group', {name: 'Step'}))
      .getByRole('radio', {name: step})),
  browserStatus: (): Promise<HTMLElement> => screen.findByRole('status', {name: 'what the browser drew'}),
  marks: async (): Promise<HTMLElement[]> => {
    const region = await screen.findByRole('region', named);
    return exhibitSamples.marksIn([...exhibitSamples.html(region), ...exhibitSamples.css(region)]);
  }
};
