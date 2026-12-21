import type {Page} from '@playwright/test';

export const readersText = {
  isSetTo: async (page: Page, standard: number): Promise<void> => {
    const devtools = await page.context().newCDPSession(page);
    await devtools.send('Page.setFontSizes', {fontSizes: {standard}});
  }
};
