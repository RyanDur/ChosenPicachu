import type {Locator, Page} from '@playwright/test';

export const liveTables = {
  part: (page: Page) => {
    const step = (name: string): Locator =>
      page.getByRole('list', {name: 'The path of a trade'}).getByRole('listitem').filter({hasText: name});
    return {
      heldThisHour: (count: number): Locator => page.getByText(`${count} trades in the last hour`, {exact: true}).first(),
      saysUnderTable: (words: RegExp): Locator => page.getByText(words),
      stepOnPath: step,
      newsOnStep: (name: string): Locator => step(name).getByRole('paragraph')
    };
  }
};
