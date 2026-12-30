import type {Locator, Page} from '@playwright/test';
import {maybe, not} from '@ryandur/sand';

// WebKit's Tab skips controls unless the system's keyboard navigation is on, and Alt+Tab reaches every one
const press = (page: Page): Promise<void> => {
  const inWebKit = maybe(page.context().browser()).map(browser => browser.browserType().name() === 'webkit').orElse(false);
  return page.keyboard.press(inWebKit ? 'Alt+Tab' : 'Tab');
};

const to = async (page: Page, control: Locator, {within = 80} = {}): Promise<void> => {
  for (
    let pressed = 0;
    pressed < within && not(await control.evaluate(element => element === document.activeElement));
    pressed++
  ) {
    await press(page);
  }
};

export const tabKey = {press, to};
