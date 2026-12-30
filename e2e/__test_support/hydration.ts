import {maybe} from '@ryandur/sand';
import type {Page} from '@playwright/test';

const released = 'hydration-released';
const releaseWaitScript = `await new Promise(resolve => addEventListener('${released}', resolve, {once: true}));\n`;

// goto waits for the load event, and every chunk is preloaded before it, so only the entry script can hold
// hydration back
export const hydration = (page: Page) => ({
  holdBack: async (address: string): Promise<void> => {
    const html = await (await page.request.get(address)).text();
    const entry = maybe(/<script type="module" src="([^"]+)"/.exec(html)).mBind(found => maybe(found[1])).either(
      source => source,
      () => {
        throw new Error(`no entry script to hold back in ${address}`);
      });
    await page.route(url => url.pathname === entry, async route => {
      const response = await route.fetch();
      await route.fulfill({response, body: `${releaseWaitScript}${await response.text()}`});
    });
  },
  release: (): Promise<boolean> => page.evaluate(event => dispatchEvent(new Event(event)), released)
});
