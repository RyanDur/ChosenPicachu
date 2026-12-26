import {not} from '@ryandur/sand';
import {expect, Page, test as base} from '@playwright/test';

// WebKit on Linux reports a fetch it cancels when the page navigates away as a page error that ends this way
// (13b30270, 5cb1d6c0)
const canceledByLeaving = /due to access control checks\.$/;
// WebKit raises this on the accordions page at load (43957899668, 43960442355)
const loopLeftUndelivered = 'ResizeObserver loop completed with undelivered notifications.';

const isWebKitNoise = (message: string): boolean =>
  canceledByLeaving.test(message) || message === loopLeftUndelivered;

export const test = base.extend<{noUncaughtErrors: void; noStubOutlivesTheJourney: void}>({
  // a stub still fetching for the page when the journey ends fails with "Test ended", reported outside any test
  noStubOutlivesTheJourney: [async ({context}, use) => {
    await use();
    await Promise.all([
      context.unrouteAll({behavior: 'ignoreErrors'}),
      ...context.pages().map(page => page.unrouteAll({behavior: 'ignoreErrors'}))
    ]);
  }, {auto: true}],
  noUncaughtErrors: [async ({context, browserName}, use) => {
    const errors: string[] = [];
    const watch = (page: Page): void => {
      page.on('pageerror', error => {
        if (not(browserName === 'webkit' && isWebKitNoise(error.message))) errors.push(`${page.url()}: ${error.message}`);
      });
    };
    context.pages().forEach(watch);
    context.on('page', watch);
    await use();
    expect(errors, 'the page threw an error the journey did not ask for').toEqual([]);
  }, {auto: true}]
});
