import type {Locator, Page} from '@playwright/test';
import {maybe, not} from '@ryandur/sand';

// WebKit's Tab skips controls unless the system's keyboard navigation is on, and Alt+Tab reaches every one
export const pressTab = (page: Page): Promise<void> => {
  const inWebKit = maybe(page.context().browser()).map(browser => browser.browserType().name() === 'webkit').orElse(false);
  return page.keyboard.press(inWebKit ? 'Alt+Tab' : 'Tab');
};

export const tabsTo = async (page: Page, control: Locator, {within = 80} = {}): Promise<void> => {
  for (
    let press = 0;
    press < within && not(await control.evaluate(element => element === document.activeElement));
    press++
  ) {
    await pressTab(page);
  }
};
