import type {Locator, Page} from '@playwright/test';
import {boxOf} from './box';
import {dragReadings} from './dragReadings';
import type {Point} from './point';
import {siteFrame} from './siteFrame';

export type Hold = {
  readonly carryTo: (to: Locator) => Promise<void>;
  readonly carryHome: () => Promise<void>;
  readonly drop: () => Promise<void>;
  readonly letGoOutsidePage: () => Promise<void>;
};

const inSteps = async (page: Page, from: Point, to: Point): Promise<void> => {
  for (let step = 1; step <= 16; step++) {
    await page.mouse.move(from.x + (to.x - from.x) * (step / 16), from.y + (to.y - from.y) * (step / 16));
  }
};

const hold = async (
  page: Page, grip: Locator, along: 'x' | 'y', pressedAt: (grip: Locator) => Promise<Point>
): Promise<Hold> => {
  await siteFrame(page).hydrated();
  await dragReadings.centeredInView(grip);
  const home = await pressedAt(grip);
  let at = home;
  const moveTo = async (to: Point): Promise<void> => {
    await inSteps(page, at, to);
    at = to;
  };
  await page.mouse.move(home.x, home.y);
  await page.mouse.down();
  return {
    carryTo: async to => {
      const box = await boxOf(to);
      const into = (start: number, length: number, from: number): number => start + length * (start < from ? 0.2 : 0.8);
      await moveTo(along === 'x'
        ? {x: into(box.x, box.width, home.x), y: home.y}
        : {x: home.x, y: into(box.y, box.height, home.y)});
    },
    carryHome: () => moveTo(home),
    drop: () => page.mouse.up(),
    letGoOutsidePage: async () => {
      const devtools = await page.context().newCDPSession(page);
      await devtools.send('Input.dispatchMouseEvent', {type: 'mouseMoved', x: at.x, y: at.y, button: 'none', buttons: 0});
    }
  };
};

const drag = async (page: Page, from: Point, to: Point): Promise<void> => {
  await siteFrame(page).hydrated();
  await page.mouse.move(from.x, from.y);
  await page.mouse.down();
  await inSteps(page, from, to);
  await page.mouse.up();
};

export const mouseCarry = {hold, drag};
