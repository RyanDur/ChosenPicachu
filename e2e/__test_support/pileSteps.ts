import type {Locator, Page} from '@playwright/test';
import type {Box} from './box';
import {drawingReads} from './drawing-reads';
import {pileCards, type Card} from './pileCards';
import {pillSwitch} from './pills';
import {siteFrame} from './site';

export type Step = '1 · Block' | '2 · Inline' | '3 · Overlap' | '4 · Z-index';
type HowTheCardsSit = 'down the page' | 'along a line' | 'overlapping' | 'neither';

const order: ('None' | Card)[] = ['None', ...pileCards];

const howTheySit = (boxes: Box[]): HowTheCardsSit => {
  if (boxes.some((box, at) => boxes.slice(at + 1).some(other => drawingReads.meet([box, other])))) return 'overlapping';
  if (boxes.every(({y}) => Math.round(y) === Math.round(boxes[0].y))) return 'along a line';
  if (boxes.slice(1).every(({y}, at) => y >= boxes[at].y + boxes[at].height)) return 'down the page';
  return 'neither';
};

export const pileSteps = (page: Page) => {
  const exhibit = page.getByRole('region', {name: 'The pile', exact: true});
  const drawn = (card: Card): Locator =>
    exhibit.getByRole('region', {name: /^What the browser draws/}).getByText(card, {exact: true});
  return {
    isOnTop: (card: Card) => (): Promise<boolean> =>
      drawingReads.takesAPressWhereAllMeet(drawn(card), pileCards.map(drawn)),
    howTheCardsSit: async (): Promise<HowTheCardsSit> => {
      const boxes = await drawingReads.boxesOnceAllDrawn(pileCards.map(drawn));
      return boxes.length === 0 ? 'neither' : howTheySit(boxes);
    },
    stepsTo: (step: Step): Promise<void> => pillSwitch(page, 'Step').choose(step),
    step: (step: Step): Locator => pillSwitch(page, 'Step').pill(step),
    arrow: (card: Card, way: 'up' | 'down'): Locator => exhibit.getByRole('button', {name: `Move the ${card} line ${way}`}),
    hint: exhibit.getByText(/^Move a line up or down/),
    movesTheLineOf: async (card: Card, way: 'up' | 'down'): Promise<void> => {
      await siteFrame(page).hydrated();
      await exhibit.getByRole('button', {name: `Move the ${card} line ${way}`}).click();
    },
    movesByKeyboard: async (card: Card, way: 'up' | 'down'): Promise<void> => {
      await siteFrame(page).hydrated();
      await exhibit.getByRole('button', {name: `Move the ${card} line ${way}`}).focus();
      await page.keyboard.press('Enter');
    },
    givesAZIndexTo: (card: 'None' | Card): Promise<void> => pillSwitch(page, 'Give a z-index to').choose(card),
    givesAZIndexByKeyboardTo: async (card: Card): Promise<void> => {
      await siteFrame(page).hydrated();
      await pillSwitch(page, 'Give a z-index to').pill('None').focus();
      for (let step = 0; step < order.indexOf(card); step += 1) {
        await page.keyboard.press('ArrowRight');
      }
    },
    verdict: exhibit.getByRole('status')
  };
};
