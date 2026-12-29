import type {BrowserContext} from '@playwright/test';

export const clipboard = {
  // headless Chromium refuses a page's write to the clipboard until it is granted; Playwright has no such grant for
  // Firefox or WebKit
  takesWhatThePageCopies: async (context: BrowserContext): Promise<void> => {
    if (context.browser()?.browserType().name() === 'chromium') await context.grantPermissions(['clipboard-write']);
  },
  pasted: async (context: BrowserContext): Promise<string> => {
    const elsewhere = await context.newPage();
    await elsewhere.setContent('<input aria-label="paste here">');
    const field = elsewhere.getByRole('textbox', {name: 'paste here'});
    await field.click();
    await elsewhere.keyboard.press('ControlOrMeta+V');
    const words = await field.inputValue();
    await elsewhere.close();
    return words;
  }
};
