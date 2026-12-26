import type {LaunchOptions} from '@playwright/test';
import {maybe, Maybe} from '@ryandur/sand';

type Engine = 'chromium' | 'firefox' | 'webkit';

// Chromium keeps only the last --blink-settings, so this one repeats the hover and pointer settings Playwright passes
const playwrightsOwnBlinkSettings = 'primaryHoverType=2,availableHoverTypes=2,primaryPointerType=4,availablePointerTypes=4';

const launchedWithTextAt: Record<Engine, (textSize: number) => Maybe<LaunchOptions>> = {
  chromium: textSize => maybe({args: [`--blink-settings=${playwrightsOwnBlinkSettings},defaultFontSize=${textSize}`]}),
  firefox: textSize => maybe({
    firefoxUserPrefs: {'font.size.variable.x-western': textSize, 'font.size.variable.x-unicode': textSize}
  }),
  webkit: () => maybe<LaunchOptions>()
};

export const readersText = {
  webKitSkipReason: 'Playwright\'s WebKit has no way to set the browser\'s own text size',
  setTo: (textSize: number, browserName: Engine): Maybe<LaunchOptions> => launchedWithTextAt[browserName](textSize)
};
