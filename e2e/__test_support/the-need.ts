import type {Locator, Page} from '@playwright/test';

export const theNeed = (page: Page) => {
  const told = page.getByRole('region', {name: 'What the trader asked for', exact: true});
  return {
    quote: told.getByRole('blockquote'),
    wordsQuoted: told.getByRole('term'),
    needs: told.getByRole('definition'),
    buildsOn: (tab: string): Locator =>
      page.getByRole('region', {name: 'What this tab builds on', exact: true}).getByRole('link', {name: tab, exact: true})
  };
};
