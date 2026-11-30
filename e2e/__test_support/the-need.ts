import type {Page} from '@playwright/test';

export const theNeed = (page: Page) => {
  const told = page.getByRole('region', {name: 'What the trader told us', exact: true});
  return {
    quote: told.getByRole('blockquote'),
    wordsQuoted: told.getByRole('term'),
    needs: told.getByRole('definition')
  };
};
