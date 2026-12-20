import type {Page} from '@playwright/test';

const origin = 'http://without-https.test';

export const withoutHttps = async (page: Page, {origin: served, pathname, search}: URL): Promise<string> => {
  await page.route(`${origin}/**`, async route =>
    route.fulfill({response: await route.fetch({url: route.request().url().replace(origin, served)})}));
  return `${origin}${pathname}${search}`;
};
