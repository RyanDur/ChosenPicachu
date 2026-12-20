import type {Locator, Page} from '@playwright/test';

export const tablesDemo = (page: Page) => {
  const howIBuiltIt = page.getByRole('group', {name: 'how I built it', exact: true});
  return {
    tutorials: {
      title: (name: string): Locator => page.getByRole('heading', {level: 2, name, exact: true}),
      script: page.getByRole('figure', {name: /^Script/})
    },
    partLink: (name: string): Locator =>
      page.getByRole('navigation', {name: 'Parts', exact: true}).getByRole('link', {name, exact: true}),
    howIBuiltIt,
    howIBuiltItTelling: (term: string): Locator =>
      howIBuiltIt.filter({has: page.getByRole('button', {name: term, exact: true, includeHidden: true})})
  };
};
