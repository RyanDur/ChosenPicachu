import type {Locator, Page} from '@playwright/test';
import {siteFrame} from './siteFrame';

type DefinedTerm = {word: Locator; definition: Locator};

export const terms = (page: Page) => {
  const termIn = async (scope: Locator, term: string): Promise<DefinedTerm> => {
    await siteFrame(page).hydrated();
    const word = scope.getByRole('button', {name: term, exact: true}).first();
    await word.scrollIntoViewIfNeeded();
    return {word, definition: scope.getByLabel(term, {exact: true}).first()};
  };
  const definedOnPart = (exhibit: string, term: string): Promise<DefinedTerm> =>
    termIn(page.getByRole('region', {name: exhibit, exact: true}), term);
  return {
    definedOnPart,
    tappedOnPart: async (exhibit: string, term: string): Promise<DefinedTerm> => {
      const defined = await definedOnPart(exhibit, term);
      await defined.word.tap();
      return defined;
    },
    elsewhere: page.getByRole('heading', {level: 2, name: 'Watch the market live', exact: true})
  };
};
