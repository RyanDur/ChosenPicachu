import type {Page} from '@playwright/test';

export const blockStorage = async (page: Page): Promise<void> => {
  await page.addInitScript(() => Object.defineProperty(window, 'localStorage', {
    get: () => {
      throw new DOMException('Storage is blocked', 'SecurityError');
    }
  }));
};
