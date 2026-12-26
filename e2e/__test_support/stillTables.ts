import {type FrameLocator, type Locator, type Page} from '@playwright/test';
import {maybe} from '@ryandur/sand';
import {market} from './market';
import {siteFrame} from './site';
import {pillSwitch} from './pills';

const measures = ['trades', 'buys', 'sells', 'volume', 'vwap', 'change'] as const;
type Measure = typeof measures[number];

type Widths = 'sized' | 'dealt';

const widthsWords: Record<Widths, string> = {sized: 'sized by what is in them', dealt: 'dealt by the style sheet'};
type Parts = {page: Page; world: string; holder: Page | FrameLocator; shown: Locator};

const frameTitle = 'the still table, in vanilla';
const stillFrameAssemblyScript = /\/still-frame-[^/]*\.js$/;
const tableIn = (holder: Page | FrameLocator): Locator => holder.getByRole('table', {name: 'Totals by lookback'});

const stillTableOf = ({page, world, holder, shown}: Parts) => {
  const table = tableIn(holder);
  const thisHour = table.getByRole('row', {name: /this hour/}).getByRole('cell');

  const numberAt = (lookback: string, measure: Measure): Locator =>
    table.getByRole('row', {name: lookback}).getByRole('cell').nth(measures.indexOf(measure));

  const otherNumbers = page.getByRole('button', {name: 'show other numbers'});

  const vwapStartsAt = async (): Promise<number> => {
    const vwap = table.getByRole('columnheader', {name: 'vwap'});
    await shown.waitFor();
    await vwap.waitFor();
    return maybe(await vwap.boundingBox()).either(({x}) => x, () => {
      throw new Error('the vwap header left the page before it was measured');
    });
  };

  const open = async (widths: Widths): Promise<void> => {
    await market(page).answers();
    await page.goto(`demos/tables/the-still-table/?demos-world=${world}&demos-widths=${widths}&demos-numbers=set-1`);
    await siteFrame(page).hydrated();
  };

  return {
    table,
    section: holder.getByRole('region', {name: 'the still table', exact: true}),
    shown,
    thisHour,
    numberAt,
    whatAScreenReaderSays: page.getByRole('paragraph').filter({hasText: /^A screen reader says:/}),
    refusal: holder.getByText('The market didn’t answer. Reload to try again.'),
    open,
    vwapStartsAt,
    otherNumbers,
    showOtherNumbers: (): Promise<void> => otherNumbers.click(),
    chooseWidths: (widths: Widths): Promise<void> =>
      pillSwitch(page, 'The columns’ widths').choose(widthsWords[widths])
  };
};

export const stillTables = {
  react: (page: Page) => stillTableOf({page, world: 'react', holder: page, shown: tableIn(page)}),
  vanilla: (page: Page) => {
    const still = stillTableOf({page, world: 'vanilla', holder: page.getByTitle(frameTitle).contentFrame(),
      shown: page.getByTitle(frameTitle)});
    return {
      ...still,
      // Firefox doesn't take focus inside a visibility: hidden frame, and this one stays hidden until it stands, so the
      // reader's table is shown first
      open: async (widths: Widths): Promise<void> => {
        await still.open(widths);
        await still.shown.waitFor({state: 'visible'});
      },
      drawnInThePage: tableIn(page),
      assemblyHeld: async (): Promise<{letGo: () => void}> => {
        const held = Promise.withResolvers<void>();
        await page.route(stillFrameAssemblyScript, async route => {
          await held.promise;
          await route.continue();
        });
        return {letGo: () => held.resolve()};
      }
    };
  }
};
