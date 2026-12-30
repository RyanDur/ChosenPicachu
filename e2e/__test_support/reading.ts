import {expect, type Page} from '@playwright/test';
import {paintWait} from './paintWait';
import {arrivalPatience} from './patience';

type Reading = number | string | null;

const stopReadingCount = 5;

// what is on its way, a page's scroll or the words that follow a drag, can pause for a frame, so one reading like the
// last is not yet a stop; WebKit on Linux draws the menu's page so slowly that the readings alone can take longer than
// an assertion waits (160801459407)
const stopsChanging = (page: Page, readsIt: () => Promise<Reading>): Promise<void> => expect(async () => {
  const stopped = await readsIt();
  for (let alike = 1; alike < stopReadingCount; alike++) {
    await paintWait.twoFrames(page);
    expect(await readsIt(), 'it is still changing').toBe(stopped);
  }
}).toPass({timeout: arrivalPatience, intervals: [50]});

export const reading = {stopsChanging};
