import type {Page} from '@playwright/test';
import type {Point} from './point';

type StepsTaken = {
  readonly orderChanged: boolean;
  readonly orderBefore: string;
  readonly stoppedAt: Point;
};

const steps = 40;

export const stepUntilTheOrderChanges = async (
  page: Page, from: Point, to: Point, order: () => Promise<string[]>
): Promise<StepsTaken> => {
  const orderBefore = (await order()).join();
  for (let step = 1; step <= steps; step++) {
    const stoppedAt = {x: from.x + (to.x - from.x) * step / steps, y: from.y + (to.y - from.y) * step / steps};
    await page.mouse.move(stoppedAt.x, stoppedAt.y);
    if ((await order()).join() !== orderBefore) return {orderChanged: true, orderBefore, stoppedAt};
  }
  return {orderChanged: false, orderBefore, stoppedAt: to};
};
