import {readFileSync} from 'node:fs';
import {expect, type Page} from '@playwright/test';
import {transformWithOxc} from 'vite';
import {accordions, type Fold} from './accordions';

const listing = 'src/pages/Demos/Accordions/plainFoldScript.ts';

// The checkbox opens and shuts the fold with no script at all, so only the end of the height's slide says that the
// listed script ran.
const marksWhereAHeightSettles = `document.addEventListener('transitionend', ({target, propertyName}) => {
  if (propertyName === 'height') target.dataset.heightSettled = 'yes';
});`;

type SlidingFold = Fold & {hasSlid: () => Promise<void>};

export const listedFoldScript = {
  runsInPlaceOfTheSites: async (page: Page): Promise<SlidingFold> => {
    const {code} = await transformWithOxc(readFileSync(listing, 'utf8'), listing);
    await page.route(/\/assets\/.*\.js$/, route => route.abort());
    await page.addInitScript(`document.addEventListener('DOMContentLoaded', () => {
${marksWhereAHeightSettles}
${code}
});`);
    await page.goto('demos/accordions/the-measured-height/');
    const fold = accordions.tab(page).foldOf('the fold measured by script', 0);
    const panel = fold.whole.getByRole('region', {includeHidden: true});
    return {...fold, hasSlid: () => expect(panel).toHaveAttribute('data-height-settled', 'yes')};
  }
};
