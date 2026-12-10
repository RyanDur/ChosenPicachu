import type {Page} from '@playwright/test';
import type {Point} from './point';

const steps = 40;

export const stepUntilTheOrderChanges = async (
  page: Page, from: Point, to: Point, order: () => Promise<string[]>
): Promise<boolean> => {
  const before = (await order()).join();
  for (let step = 1; step <= steps; step++) {
    await page.mouse.move(from.x + (to.x - from.x) * step / steps, from.y + (to.y - from.y) * step / steps);
    if ((await order()).join() !== before) return true;
  }
  return false;
};
