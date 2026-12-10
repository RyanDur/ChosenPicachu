import type {Page} from '@playwright/test';
import type {Point} from './point';
import {assertionPatience} from './patience';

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
  // a dragover's trade is drawn after the event, so any step's trade can land after its read; the next step sees it,
  // but after the last step only this wait can
  const giveUpAt = Date.now() + assertionPatience;
  while (Date.now() < giveUpAt) {
    if ((await order()).join() !== orderBefore) return {orderChanged: true, orderBefore, stoppedAt: to};
  }
  return {orderChanged: false, orderBefore, stoppedAt: to};
};
