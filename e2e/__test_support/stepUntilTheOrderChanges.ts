import type {Page} from '@playwright/test';

type Point = {x: number; y: number};

const steps = 40;

export const stepUntilTheOrderChanges = async (
  page: Page, from: Point, to: Point, order: () => Promise<string[]>
): Promise<void> => {
  const before = (await order()).join();
  for (let step = 1; step <= steps; step++) {
    await page.mouse.move(from.x + (to.x - from.x) * step / steps, from.y + (to.y - from.y) * step / steps);
    if ((await order()).join() !== before) return;
  }
  throw new Error(`the order never changed: still ${before} after carrying across`);
};
