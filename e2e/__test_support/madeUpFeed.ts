import type {Page} from '@playwright/test';
import {boxOf} from './box';

export const madeUpFeed = (page: Page) => {
  const newest = page.getByRole('list', {name: 'A made-up feed · the newest message is at the top', exact: true})
    .getByRole('listitem').first();

  return {
    newestMessageEnds: async (): Promise<number> => {
      const {y, height} = await boxOf(newest.getByText(/^\{"type"/), 'the feed shows no message');
      return y + height;
    },
    whatTheNewestIsStarts: async (): Promise<number> =>
      (await boxOf(newest.getByText('a trade', {exact: true}), 'the feed does not say what its newest message is')).y
  };
};
