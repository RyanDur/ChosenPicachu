import {screen, within} from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import {exhibitSamples} from '@pages/Demos/__test_support';
import {listings} from '@pages/Demos/tutorial/__test_support';

type Step = '1 · In the flow' | '2 · Float' | '3 · The clearfix' | '4 · What we have now';

const exhibit = (): HTMLElement => screen.getByRole('region', {name: 'Where Second goes'});

const steps = (): HTMLElement => within(exhibit()).getByRole('group', {name: 'The parent that lost its height'});

const marks = (): HTMLElement[] => exhibitSamples.marksIn(exhibitSamples.css(exhibit()).slice(-1));

export const clearfixTray = {
  stepsTo: async (step: Step): Promise<void> => userEvent.click(within(steps()).getByRole('radio', {name: step})),
  question: (): HTMLElement => within(exhibit()).getByText('Has a parent box collapsed on you?'),
  opener: (): HTMLElement => within(exhibit()).getByText('Show me the clearfix'),
  openerIfOffered: (): HTMLElement | null => within(exhibit()).queryByText('Show me the clearfix'),
  opens: async (): Promise<void> => userEvent.click(within(exhibit()).getByText('Show me the clearfix')),
  closes: async (): Promise<void> => userEvent.click(within(exhibit()).getByText('Close')),
  steps,
  whatTheParentDid: (): HTMLElement => within(exhibit()).getByRole('status', {name: 'what the parent did'}),
  step: (step: Step): HTMLElement => within(steps()).getByRole('radio', {name: step}),
  marks: (): HTMLElement[] => marks(),
  markedWords: (): string[] => exhibitSamples.markedWords(marks()),
  listingsRead: (): string[] => listings.readingOrder(exhibit())
};
