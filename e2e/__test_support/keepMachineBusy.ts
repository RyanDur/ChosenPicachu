import type {Page} from '@playwright/test';

export const keepMachineBusy = async (page: Page): Promise<void> => {
  await page.addInitScript(() => window.addEventListener('click', () => setInterval(() => {
    const until = performance.now() + 60;
    while (performance.now() < until);
  }), {capture: true, once: true}));
};
