import type {LaunchOptions} from '@playwright/test';
import {maybe, Maybe} from '@ryandur/sand';

type Engine = 'chromium' | 'firefox' | 'webkit';

const launchedWithTextAt: Record<Engine, (textSize: number) => Maybe<LaunchOptions>> = {
  chromium: textSize => maybe({args: [`--blink-settings=defaultFontSize=${textSize}`]}),
  firefox: textSize => maybe({
    firefoxUserPrefs: {'font.size.variable.x-western': textSize, 'font.size.variable.x-unicode': textSize}
  }),
  webkit: () => maybe<LaunchOptions>()
};

export const readersText = {
  webKitSkipReason: 'Playwright\'s WebKit has no way to set the browser\'s own text size',
  setTo: (textSize: number, browserName: Engine): Maybe<LaunchOptions> => launchedWithTextAt[browserName](textSize)
};
