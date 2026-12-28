import type {Locator, Page} from '@playwright/test';

export const liveTables = {
  part: (page: Page) => {
    const step = (name: string): Locator =>
      page.getByRole('list', {name: 'The path of a trade'}).getByRole('listitem').filter({hasText: name});
    return {
      saysUnderTheTable: (words: RegExp): Locator => page.getByText(words),
      stepOnThePath: step,
      newsOnTheStep: (name: string): Locator => step(name).getByRole('paragraph')
    };
  }
};
