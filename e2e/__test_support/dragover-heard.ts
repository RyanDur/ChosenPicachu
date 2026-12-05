import {expect, type Locator, type Page} from '@playwright/test';

type Point = {x: number; y: number};

// WebKit drops nothing where the page has not yet heard a dragover, and a move onto an element the pointer has just
// reached can fire dragenter with no dragover. So the element listens first, and the pointer nudges through the aims
// it is given until the element hears one.
export const nudgeUntilADragoverIsHeard = async (
  page: Page, hearing: Locator, aims: readonly Point[]
): Promise<void> => {
  await hearing.evaluate(element => {
    delete element.dataset.dragoverHeard;
    element.addEventListener('dragover', () => {
      element.dataset.dragoverHeard = 'yes';
    }, {once: true});
  });
  for (const aim of aims) {
    await page.mouse.move(aim.x, aim.y);
    const isHeard = await expect(hearing).toHaveAttribute('data-dragover-heard', 'yes', {timeout: 250})
      .then(() => true, () => false);
    if (isHeard) return;
  }
  throw new Error(`no dragover was heard after ${aims.length} nudges`);
};
