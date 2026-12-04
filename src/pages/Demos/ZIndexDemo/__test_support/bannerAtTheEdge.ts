import {screen, within} from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import {exhibitSamples} from '@pages/Demos/__test_support';

type Step = '1 · Written in a card' | '2 · Moved to the page' | '3 · A bigger number arrives';

const find = (): Promise<HTMLElement> =>
  screen.findByRole('region', {name: 'A fixed banner, in a card and on the page'});

const stepIn = (exhibit: HTMLElement, step: Step): HTMLElement =>
  within(within(exhibit).getByRole('group', {name: 'Step'})).getByRole('radio', {name: step});

export const bannerAtTheEdge = {
  find,
  step: async (step: Step): Promise<HTMLElement> => stepIn(await find(), step),
  stepTo: async (step: Step): Promise<void> => userEvent.click(stepIn(await find(), step)),
  verdict: async (): Promise<HTMLElement> => within(await find()).getByRole('status', {name: 'what the browser drew'}),
  line: async (label: string): Promise<HTMLElement> => within(await find()).getByRole('status', {name: label}),
  whereWeMeetIt: async (): Promise<HTMLElement> => within(await find()).getByRole('definition'),
  marksInTheCss: async (): Promise<HTMLElement[]> => exhibitSamples.marksIn(exhibitSamples.css(await find())),
  markedWordsInTheHtml: async (): Promise<string[]> =>
    exhibitSamples.markedWords(exhibitSamples.marksIn(exhibitSamples.html(await find())))
};
