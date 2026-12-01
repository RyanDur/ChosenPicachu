import {expect, test, type Browser, type Page} from '@playwright/test';
import {differences, heldStill, lookOf, type Look} from './look';
import {maybe, not} from '@ryandur/sand';
import {views, type View} from './views';

const stages = {before: 'http://localhost:4530/ChosenPicachu/', after: 'http://localhost:4531/ChosenPicachu/'};
const sizes = [{width: 1440, height: 900}, {width: 1000, height: 900}, {width: 390, height: 844}] as const;

const steadyLookOf = async (page: Page): Promise<Look> => {
  let last = await lookOf(page);
  for (let read = 0; read < 5; read++) {
    await page.waitForTimeout(250);
    const now = await lookOf(page);
    if (not(differences(last, now).length)) return now;
    last = now;
  }
  return last;
};

const looked = async (
  browser: Browser,
  base: string,
  view: View,
  viewport: {width: number; height: number}
): Promise<Look> => {
  const context = await browser.newContext({viewport, reducedMotion: 'reduce', serviceWorkers: view.withoutWorkers ? 'block' : 'allow'});
  const page: Page = await context.newPage();
  const settled = await heldStill(page);
  if (view.held) await page.route(view.held, () => new Promise(() => undefined));
  const refusal = Promise.withResolvers<void>();
  if (view.refused) await page.route(view.refused, async route => {
    await refusal.promise;
    await route.fulfill({status: 500, json: []});
  });
  await page.goto(base + view.page.path);
  await page.getByRole(view.page.ready).first().waitFor();
  if (view.page.loaded) await view.page.loaded(page).waitFor();
  await settled();
  refusal.resolve();
  if (view.into) await view.into(page);
  await settled();
  const look = await steadyLookOf(page);
  await context.close();
  return look;
};

const drawnAt = (width: number) => ({atWidths}: View): boolean =>
  maybe(atWidths).map(widths => widths.includes(width)).orElse(true);

for (const viewport of sizes) {
  for (const view of views.filter(drawnAt(viewport.width))) {
    test(`${view.page.name}, ${view.name}, at ${viewport.width}, looks as it did`, async ({browser}) => {
      const [before, after] = await Promise.all([
        looked(browser, stages.before, view, viewport),
        looked(browser, stages.after, view, viewport)
      ]);
      const moved = differences(before, after);

      expect(moved, moved.slice(0, 60).join('\n')).toEqual([]);
    });
  }
}
