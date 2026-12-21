import type {Locator, Page} from '@playwright/test';
import {boxOf, type Box} from './box';
import {drawingReads} from './drawing-reads';
import {pileCards, type Card} from './pileCards';
import {pillSwitch} from './pills';
import {siteFrame} from './site';

export type Step = '1 · Block' | '2 · Inline' | '3 · Overlap' | '4 · Z-index';
type HowTheCardsSit = 'down the page' | 'along a line' | 'overlapping' | 'neither';

const order: ('None' | Card)[] = ['None', ...pileCards];

const meet = (one: Box, other: Box): boolean =>
  one.x < other.x + other.width && other.x < one.x + one.width
  && one.y < other.y + other.height && other.y < one.y + one.height;

const howTheySit = (boxes: Box[]): HowTheCardsSit => {
  if (boxes.some((box, at) => boxes.slice(at + 1).some(other => meet(box, other)))) return 'overlapping';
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
    // expect.poll asks no more once a read throws, so cards that aren't all drawn yet answer neither
    howTheCardsSit: (): Promise<HowTheCardsSit> =>
      Promise.all(pileCards.map(card => boxOf(drawn(card)))).then(howTheySit, () => 'neither'),
    stepsTo: (step: Step): Promise<void> => pillSwitch(page, 'Step').choose(step),
    step: (step: Step): Locator => pillSwitch(page, 'Step').pill(step),
    arrow: (card: Card, way: 'up' | 'down'): Locator => exhibit.getByRole('button', {name: `Move the ${card} line ${way}`}),
    hint: exhibit.getByText(/^Move a line up or down/),
    movesTheLineOf: async (card: Card, way: 'up' | 'down'): Promise<void> => {
      await siteFrame(page).hydrated();
      await exhibit.getByRole('button', {name: `Move the ${card} line ${way}`}).click();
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
