import type {Page} from '@playwright/test';

const anHour = 60 * 60 * 1000;

export const stoppedClock = (page: Page) => ({
  showing: async (time: Date): Promise<void> => {
    // The installed clock runs in real time until it is paused, and pausing refuses a time already passed,
    // so it starts an hour early: no page is open yet to run a timer in that hour.
    await page.clock.install({time: new Date(time.getTime() - anHour)});
    await page.clock.pauseAt(time);
  }
});
