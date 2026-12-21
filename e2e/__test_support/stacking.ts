import type {Locator, Page} from '@playwright/test';
import {boxOf, type Box} from './box';
import {drawingReads} from './drawing-reads';
import {pillSwitch} from './pills';
import {siteFrame} from './site';

export type Card = 'First' | 'Second' | 'Third';
export type Step = '1 · Block' | '2 · Inline' | '3 · Overlap' | '4 · Z-index';
type HowTheCardsSit = 'down the page' | 'along a line' | 'overlapping' | 'neither';

const order: ('None' | Card)[] = ['None', 'First', 'Second', 'Third'];

const cards: Card[] = ['First', 'Second', 'Third'];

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
      drawingReads.takesAPressWhereAllMeet(drawn(card), cards.map(drawn)),
    howTheCardsSit: async (): Promise<HowTheCardsSit> =>
      howTheySit(await Promise.all(cards.map(card => boxOf(drawn(card))))),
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

export const stackingPile = (page: Page) => {
  const pile = page.getByRole('region', {name: 'The pile'});
  const raisedGroup = pile.getByRole('group', {name: 'card raised'});
  const expander = pile.getByRole('button', {name: 'Expand'});
  const drawn = (card: Card): Locator => pile.getByRole('listitem').filter({hasText: card});
  return {
    expander,
    collapser: pile.getByRole('button', {name: 'Collapse'}),
    isOnTop: (card: Card) => (): Promise<boolean> =>
      drawingReads.takesAPressWhereAllMeet(drawn(card), cards.map(drawn)),
    takesAPress: (card: Card) => (): Promise<boolean> =>
      drawingReads.takesAPressWhereAllMeet(drawn(card), [drawn(card)]),
    raise: async (card: Card): Promise<void> => {
      await siteFrame(page).hydrated();
      await raisedGroup.getByText(card, {exact: true}).click();
    },
    expand: async (): Promise<void> => {
      await siteFrame(page).hydrated();
      await expander.click();
    },
    collapse: async (): Promise<void> => {
      await siteFrame(page).hydrated();
      await pile.getByRole('button', {name: 'Collapse'}).click();
    }
  };
};
