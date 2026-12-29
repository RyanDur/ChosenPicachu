import {readFileSync} from 'node:fs';
import type {Locator, Page} from '@playwright/test';
import {transformWithOxc} from 'vite';
import {accordions, type Fold} from './accordions';

const listing = 'src/pages/Demos/Accordions/plainFoldScript.ts';

// The checkbox opens and shuts the fold with no script at all, so only the end of the height's slide says that the
// listed script ran. Firefox says that a height set with no slide ended too, after no time.
const marksEachSlidesEnd = `document.addEventListener('transitionend', ({target, propertyName, elapsedTime}) => {
  if (propertyName !== 'height' || elapsedTime === 0) return;
  target.dataset.slid = target.offsetHeight > 0 ? 'open' : 'shut';
});`;

type SlidingFold = Fold & {panel: Locator};

export const listedFoldScript = {
  runsInPlaceOfTheSites: async (page: Page): Promise<SlidingFold> => {
    const {code} = await transformWithOxc(readFileSync(listing, 'utf8'), listing);
    await page.route(/\/assets\/.*\.js$/, route => route.abort());
    await page.addInitScript(`document.addEventListener('DOMContentLoaded', () => {
${marksEachSlidesEnd}
${code}
});`);
    await page.goto('demos/accordions/the-measured-height/');
    const fold = accordions.tab(page).foldOf('the fold measured by script', 0);
    return {...fold, panel: fold.whole.getByRole('region', {includeHidden: true})};
  }
};
