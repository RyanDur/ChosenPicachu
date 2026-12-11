import {expect, Page} from '@playwright/test';
import {test} from './__test_support/journey';
import {tableWorlds} from './__test_support';

const held = 'The arrangement the store holds:';
const handed = 'The order the read hands the table:';

const listed = (words: string): readonly string[] => words.split(', ');

const rowsHeld = async (page: Page): Promise<readonly string[]> =>
  listed((await tableWorlds.rowsToldLine(page, held).textContent())?.match(/Rows: (.*)\. Ordered by:/)?.[1] ?? '');

const rowsHanded = async (page: Page): Promise<readonly string[]> =>
  listed((await tableWorlds.rowsToldLine(page, handed).textContent())?.replace(/\.$/, '') ?? '');

for (const stage of tableWorlds.menuPart) {
  test.describe(`the part Order the rows by a measure in the ${stage.name} world`, {tag: '@desktop'}, () => {
    test('tells the measure the rows are ordered by', async ({page}) => {
      const table = await tableWorlds.opened(page, stage);

      await table.sortBy('volume', 'descending');

      await expect(tableWorlds.rowsToldLine(page, held)).toHaveText(/Ordered by: volume, descending\.$/);
    });

    test('hands the table an order other than the trader’s rows while a measure orders them', async ({page}) => {
      const table = await tableWorlds.opened(page, stage);

      await table.sortBy('volume', 'descending');

      await expect(tableWorlds.rowsToldLine(page, held)).toHaveText(/Ordered by: volume, descending\.$/);
      expect(await rowsHanded(page)).not.toEqual(await rowsHeld(page));
    });

    test('hands the table the trader’s rows again on reset', async ({page}) => {
      const table = await tableWorlds.opened(page, stage);
      await table.sortBy('volume', 'descending');
      await expect(tableWorlds.rowsToldLine(page, held)).toHaveText(/Ordered by: volume, descending\.$/);

      await table.sortBy('volume', 'reset');

      await expect(tableWorlds.rowsToldLine(page, held)).toHaveText(/Ordered by: no measure\.$/);
      expect(await rowsHanded(page)).toEqual(await rowsHeld(page));
    });

    test('ends the ordering when a row moves by its grip, and keeps the other rows where they were showing', async ({page}) => {
      const table = await tableWorlds.opened(page, stage);
      await table.sortBy('volume', 'descending');
      await expect(tableWorlds.rowsToldLine(page, held)).toHaveText(/Ordered by: volume, descending\.$/);
      const [first, second, ...rest] = await rowsHanded(page);

      await table.moveRowByKey(1, 'ArrowDown');

      await expect(tableWorlds.rowsToldLine(page, held)).toHaveText(/Ordered by: no measure\.$/);
      await expect(tableWorlds.rowsToldLine(page, handed)).toHaveText(`${[second, first, ...rest].join(', ')}.`);
    });

    test('reports the ordering and its reset', async ({page}) => {
      const table = await tableWorlds.opened(page, stage);
      await table.listenToTheMoveReport();

      await table.sortBy('volume', 'descending');
      await expect(tableWorlds.rowsToldLine(page, held)).toHaveText(/Ordered by: volume, descending\.$/);
      await table.sortBy('volume', 'reset');

      await expect.poll(() => table.whatTheMoveReportSaid()).toEqual(['volume sorted descending', 'volume sort reset']);
    });
  });
}
