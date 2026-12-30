import type {Locator, Page} from '@playwright/test';
import type {Box} from './box';
import {drawingOverlap} from './drawingOverlap';
import {pileCards, type Card} from './pileCards';
import {pillSwitch} from './pillSwitch';
import {siteFrame} from './siteFrame';

export type Step = '1 · Block' | '2 · Inline' | '3 · Overlap' | '4 · Z-index';
type CardArrangement = 'down the page' | 'along a line' | 'overlapping' | 'neither';

const cardArrangement = (boxes: Box[]): CardArrangement => {
  if (boxes.some((box, at) => boxes.slice(at + 1).some(other => drawingOverlap.meet([box, other])))) return 'overlapping';
  if (boxes.every(({y}) => Math.round(y) === Math.round(boxes[0].y))) return 'along a line';
  if (boxes.slice(1).every(({y}, at) => y >= boxes[at].y + boxes[at].height)) return 'down the page';
  return 'neither';
};

export const pileExhibit = (page: Page) => {
  const exhibit = page.getByRole('region', {name: 'The pile', exact: true});
  const drawn = (card: Card): Locator =>
    exhibit.getByRole('region', {name: /^What the browser draws/}).getByText(card, {exact: true});
  return {
    isOnTop: (card: Card) => (): Promise<boolean> =>
      drawingOverlap.takesAPressWhereAllMeet(drawn(card), pileCards.map(drawn)),
    howTheCardsSit: async (): Promise<CardArrangement> => {
      const boxes = await drawingOverlap.boxesOnceAllDrawn(pileCards.map(drawn));
      return boxes.length === 0 ? 'neither' : cardArrangement(boxes);
    },
    stepsTo: (step: Step): Promise<void> => pillSwitch(page, 'Step').choose(step),
    step: (step: Step): Locator => pillSwitch(page, 'Step').pill(step),
    arrow: (card: Card, way: 'up' | 'down'): Locator => exhibit.getByRole('button', {name: `Move the ${card} line ${way}`}),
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
    verdict: exhibit.getByRole('status')
  };
};
