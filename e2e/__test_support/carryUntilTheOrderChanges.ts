import type {Page} from '@playwright/test';
import {stepUntilTheOrderChanges} from './stepUntilTheOrderChanges';

type Point = {x: number; y: number};

export const carryUntilTheOrderChanges = async (
  page: Page, from: Point, to: Point, order: () => Promise<string[]>
): Promise<void> => {
  await page.mouse.move(from.x, from.y);
  await page.mouse.down();
  await stepUntilTheOrderChanges(page, from, to, order);
};
