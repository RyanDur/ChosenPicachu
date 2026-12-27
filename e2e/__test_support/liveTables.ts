import type {FrameLocator, Locator, Page} from '@playwright/test';

const liveTableIn = (holder: Page | FrameLocator) => ({
  thisHour: holder.getByRole('region', {name: 'the live table'})
    .getByRole('table', {name: 'Totals by lookback'}).getByRole('row', {name: /this hour/}).getByRole('cell'),
  refusal: holder.getByText('The market didn’t answer. Reload to try again.')
});

export const liveTables = {
  react: (page: Page) => liveTableIn(page),
  vanilla: (page: Page) => liveTableIn(page.getByTitle('the live table, in vanilla').contentFrame()),
  part: (page: Page) => {
    const step = (name: string): Locator =>
      page.getByRole('list', {name: 'The path of a trade'}).getByRole('listitem').filter({hasText: name});
    return {
      saysUnderTheTable: (words: RegExp): Locator => page.getByText(words),
      stepOnThePath: step,
      newsOnTheStep: (name: string): Locator => step(name).getByRole('paragraph'),
      linkToTheSocketPart: page.getByRole('link', {name: 'Charts part 2', exact: true}),
      howReactFollowsTheStore: page.getByText('How React follows the store.')
    };
  }
};
