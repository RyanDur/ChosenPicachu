import type {LaunchOptions} from '@playwright/test';
import {maybe, Maybe} from '@ryandur/sand';

type Engine = 'chromium' | 'firefox' | 'webkit';

type Launch = {readonly browserName: Engine; readonly headless: boolean};

// Chromium keeps only the last --blink-settings, and Playwright passes its own hover and pointer settings in one only
// when headless, so a headless launch repeats them
const playwrightsOwnBlinkSettings = ['primaryHoverType=2', 'availableHoverTypes=2', 'primaryPointerType=4', 'availablePointerTypes=4'];

const launchedWithTextAt: Record<Engine, (textSize: number, headless: boolean) => Maybe<LaunchOptions>> = {
  chromium: (textSize, headless) => maybe({
    args: [`--blink-settings=${[...headless ? playwrightsOwnBlinkSettings : [], `defaultFontSize=${textSize}`].join(',')}`]
  }),
  firefox: textSize => maybe({
    firefoxUserPrefs: {'font.size.variable.x-western': textSize, 'font.size.variable.x-unicode': textSize}
  }),
  webkit: () => maybe<LaunchOptions>()
};

export const readersText = {
  webKitSkipReason: 'Playwright\'s WebKit has no way to set the browser\'s own text size',
  setTo: (textSize: number, {browserName, headless}: Launch): Maybe<LaunchOptions> =>
    launchedWithTextAt[browserName](textSize, headless)
};
