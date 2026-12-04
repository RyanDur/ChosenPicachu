import type {Page} from '@playwright/test';

type Point = {x: number; y: number};

export const pointerCarry = async (page: Page, from: Point, to: Point): Promise<void> => {
  await page.mouse.move(from.x, from.y);
  await page.mouse.down();
  await page.mouse.move(from.x + 10, from.y, {steps: 3});
  await page.mouse.move(to.x, to.y, {steps: 12});
};
