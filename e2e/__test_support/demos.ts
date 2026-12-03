import type {Page} from '@playwright/test';
import {siteFrame} from './site';

export const demosPage = (page: Page) => ({
  recipeStory: page.getByRole('region', {name: /^build (it yourself: .+|the .+ yourself)$/}).getByRole('group').first(),
  opensTheTablesFromTheRail: async (): Promise<void> => {
    await siteFrame(page).railLink('Demos').click();
    await page.getByRole('navigation', {name: 'demos', exact: true}).getByRole('link', {name: 'Tables', exact: true}).click();
  }
});
