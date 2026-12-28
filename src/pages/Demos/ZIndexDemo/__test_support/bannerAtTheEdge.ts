import {screen, within} from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import {computeAccessibleName} from 'dom-accessibility-api';
import {exhibitSamples} from '@pages/Demos/__test_support';

type Step = '1 · Written in a card' | '2 · Moved to the page' | '3 · A bigger number arrives';

const find = (): Promise<HTMLElement> =>
  screen.findByRole('region', {name: 'A fixed banner, in a card and on the page'});

const stepIn = (exhibit: HTMLElement, step: Step): HTMLElement =>
  within(within(exhibit).getByRole('group', {name: 'Step'})).getByRole('radio', {name: step});

export const bannerAtTheEdge = {
  find,
  step: async (step: Step): Promise<HTMLElement> => stepIn(await find(), step),
  tabsFromTheLittlePage: async (presses: number): Promise<string[]> => {
    const shown = within(await find());
    shown.getByRole('region', {name: 'The little page'}).focus();
    const reached: string[] = [];
    for (let press = 0; press < presses; press += 1) {
      await userEvent.tab();
      reached.push(computeAccessibleName(document.activeElement ?? document.body));
    }
    return reached;
  },
  buttonsOnTheLittlePage: async (): Promise<string[]> => within(within(await find()).getByRole('region', {name: 'The little page'}))
    .getAllByRole('button').map(button => computeAccessibleName(button)),
  helpIfAny: async (): Promise<HTMLElement | null> => within(await find()).queryByRole('button', {name: /^Help/}),
  stepTo: async (step: Step): Promise<void> => userEvent.click(stepIn(await find(), step)),
  verdict: async (): Promise<HTMLElement> => within(await find()).getByRole('status', {name: 'what the browser drew'}),
  line: async (label: string): Promise<HTMLElement> => within(await find()).getByRole('status', {name: label}),
  whereWeMeetIt: async (): Promise<HTMLElement> => within(await find()).getByRole('definition'),
  marksInTheCss: async (): Promise<HTMLElement[]> => exhibitSamples.marksIn(exhibitSamples.css(await find())),
  markedWordsInTheHtml: async (): Promise<string[]> =>
    exhibitSamples.markedWords(exhibitSamples.marksIn(exhibitSamples.html(await find())))
};
