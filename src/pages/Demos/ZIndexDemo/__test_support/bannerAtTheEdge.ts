import {screen, within} from '@testing-library/react';
import userEvent from '@testing-library/user-event';

type Step = '1 · Written in a card' | '2 · Moved to the page' | '3 · A bigger number arrives';

const find = (): Promise<HTMLElement> =>
  screen.findByRole('region', {name: 'A fixed banner, in a card and on the page'});

const stepIn = (exhibit: HTMLElement, step: Step): HTMLElement =>
  within(within(exhibit).getByRole('group', {name: 'Step'})).getByRole('radio', {name: step});

export const bannerAtTheEdge = {
  step: async (step: Step): Promise<HTMLElement> => stepIn(await find(), step),
  stepTo: async (step: Step): Promise<void> => userEvent.click(stepIn(await find(), step)),
  verdict: async (): Promise<HTMLElement> => within(await find()).getByRole('status', {name: 'what the browser drew'}),
  line: async (label: string): Promise<HTMLElement> => within(await find()).getByRole('status', {name: label}),
  whereWeMeetIt: async (): Promise<HTMLElement> => within(await find()).getByRole('definition'),
  marksInTheCss: async (): Promise<HTMLElement[]> => within(await find()).getAllByRole('figure')
    .filter(sample => (sample.textContent ?? '').startsWith('CSS'))
    .flatMap(sample => within(sample).queryAllByRole('mark'))
};
