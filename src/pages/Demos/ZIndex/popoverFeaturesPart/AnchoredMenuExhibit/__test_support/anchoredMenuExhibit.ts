import {screen, within} from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import {paragraphOpening} from '@__test_support/paragraph';
import {exhibitSamples, labeledLines} from '@pages/Demos/__test_support';
import {exhibitReads} from '../../../__test_support/exhibitReads';

type Step = '1 · A popover' | '2 · Anchor it' | '3 · A second placement';

const exhibitRegion = (): Promise<HTMLElement> => screen.findByRole('region', {name: 'The menu, beside its button'});

const step = async (named: Step): Promise<HTMLElement> =>
  within(within(await exhibitRegion()).getByRole('group', {name: 'Build the menu'})).getByRole('radio', {name: named});

export const anchoredMenuExhibit = {
  tabOrder: async (): Promise<HTMLElement> => labeledLines.shown(await exhibitRegion(), 'Tab order:'),
  step,
  stepsTo: async (named: Step): Promise<void> => userEvent.click(await step(named)),
  opens: async (): Promise<void> => userEvent.click(within(await exhibitRegion()).getByRole('button', {name: 'Sort by'})),
  list: async (): Promise<HTMLElement> => within(await exhibitRegion()).getByRole('list', {name: 'Sort by'}),
  listIfOpen: async (): Promise<HTMLElement | null> =>
    within(await exhibitRegion()).queryByRole('list', {name: 'Sort by'}),
  stepsByKeyFrom: async (named: Step, key: 'ArrowLeft' | 'ArrowRight'): Promise<void> => {
    (await step(named)).focus();
    await userEvent.keyboard(`{${key}}`);
  },
  windowBar: async (): Promise<HTMLElement> => within(await exhibitRegion()).getByText(/^The window/),
  whatTheListDid: async (): Promise<HTMLElement> => exhibitReads.whatTheListDid(await exhibitRegion()),
  howItGotThere: (opening: RegExp): HTMLElement => paragraphOpening(opening),
  marks: async (): Promise<HTMLElement[]> => exhibitSamples.marksIn(exhibitSamples.css(await exhibitRegion())),
  markedWords: async (): Promise<string[]> =>
    exhibitSamples.markedWords(exhibitSamples.marksIn(exhibitSamples.css(await exhibitRegion())))
};
