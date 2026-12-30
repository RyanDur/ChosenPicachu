import type {LaunchOptions} from '@playwright/test';

type Engine = 'chromium' | 'firefox' | 'webkit';

type Launch = {readonly browserName: Engine; readonly headless: boolean};

// Chromium keeps only the last --blink-settings, and Playwright passes its own hover and pointer settings in one only
// when headless, so a headless launch repeats them
const playwrightsOwnBlinkSettings = ['primaryHoverType=2', 'availableHoverTypes=2', 'primaryPointerType=4', 'availablePointerTypes=4'];

const launchedWithTextAt: Record<Engine, (textSize: number, headless: boolean) => LaunchOptions> = {
  chromium: (textSize, headless) => ({
    args: [`--blink-settings=${[...headless ? playwrightsOwnBlinkSettings : [], `defaultFontSize=${textSize}`].join(',')}`]
  }),
  firefox: textSize => ({
    firefoxUserPrefs: {'font.size.variable.x-western': textSize, 'font.size.variable.x-unicode': textSize}
  }),
  webkit: () => {
    throw new Error('Playwright\'s WebKit has no way to set the browser\'s own text size');
  }
};

export const browserTextSize = {
  setTo: (textSize: number, {browserName, headless}: Launch): LaunchOptions =>
    launchedWithTextAt[browserName](textSize, headless)
};
