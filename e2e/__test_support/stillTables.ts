import {type FrameLocator, type Locator, type Page} from '@playwright/test';
import {maybe} from '@ryandur/sand';
import {standInMarket} from './standInMarket';
import {frameDocument} from './frameDocument';
import {siteFrame} from './siteFrame';
import {pillSwitch} from './pillSwitch';

const measures = ['trades', 'buys', 'sells', 'volume', 'vwap', 'change'] as const;
type Measure = typeof measures[number];

type Widths = 'sized' | 'dealt';

const widthsWords: Record<Widths, string> = {sized: 'sized by what is in them', dealt: 'dealt by the style sheet'};
type Parts = {page: Page; world: string; holder: Page | FrameLocator; shown: Locator};

const frameTitle = 'the still table, in vanilla';
const stillTableAssemblyScript = /\/stillTableAssembly-[^/]*\.js$/;
const tableIn = (holder: Page | FrameLocator): Locator => holder.getByRole('table', {name: 'Totals by lookback'});

// Firefox takes no focus inside a frame that is visibility: hidden
const shownAfter = async (shown: Locator, arrival: Promise<void>): Promise<void> => {
  await arrival;
  await shown.waitFor({state: 'visible'});
};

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

  const arrivesAt = async (choices: string): Promise<void> => {
    await standInMarket(page).answers();
    await page.goto(`demos/tables/the-still-table/?demos-world=${world}&demos-numbers=set-1&${choices}`);
    await shownAfter(shown, siteFrame(page).hydrated());
  };

  return {
    table,
    section: holder.getByRole('region', {name: 'the still table', exact: true}),
    shown,
    lastColumn: table.getByRole('columnheader').last(),
    thisHour,
    tradesThisHour: thisHour.first(),
    numberAt,
    whatAScreenReaderSays: page.getByRole('paragraph').filter({hasText: /^A screen reader says:/}),
    refusal: holder.getByText('The market didn’t answer. Reload to try again.'),
    open: (widths: Widths): Promise<void> => arrivesAt(`demos-widths=${widths}`),
    followsALinkToANumber: (pressed: string): Promise<void> => arrivesAt(`demos-pressed=${pressed}`),
    vwapStartsAt,
    otherNumbers,
    showOtherNumbers: (): Promise<void> => otherNumbers.click(),
    chooseWidths: (widths: Widths): Promise<void> =>
      pillSwitch(page, 'The columns’ widths').choose(widthsWords[widths])
  };
};

export const stillTables = {
  marketHourCells: ['2', '1', '1', '0.35', '$50,001.71', '+$1.00'],
  react: (page: Page) => stillTableOf({page, world: 'react', holder: page, shown: tableIn(page)}),
  vanilla: (page: Page) => {
    const still = stillTableOf({page, world: 'vanilla', holder: page.getByTitle(frameTitle).contentFrame(),
      shown: page.getByTitle(frameTitle)});
    return {
      ...still,
      reloadsTheFrame: (): Promise<void> =>
        shownAfter(still.shown, frameDocument(still.shown).reloadUntilItHasThePagesChoices()),
      drawnInThePage: tableIn(page),
      assemblyHeld: async (): Promise<{letGo: () => void}> => {
        const held = Promise.withResolvers<void>();
        await page.route(stillTableAssemblyScript, async route => {
          await held.promise;
          await route.continue();
        });
        return {letGo: () => held.resolve()};
      }
    };
  }
};
