import type {Page} from '@playwright/test';
import {empty} from '@ryandur/sand';
import {boxOf} from './box';

export const waysCompared = (page: Page) => {
  const way = (name: string) => page.getByRole('table', {name: 'The two ways, compared'})
    .getByRole('row').filter({has: page.getByRole('rowheader', {name})});

  return {
    nameEnds: async (name: string): Promise<number> => {
      const box = await boxOf(way(name).getByRole('rowheader'), `no way is called ${name}`);
      return box.y + box.height;
    },
    sentencesStart: async (name: string): Promise<number> => {
      const boxes = await Promise.all((await way(name).getByRole('cell').all()).map(cell => boxOf(cell)));
      if (empty(boxes)) throw new Error(`no sentences stand beside ${name}`);
      return Math.min(...boxes.map(({y}) => y));
    }
  };
};
