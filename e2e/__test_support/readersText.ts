import type {LaunchOptions} from '@playwright/test';

type Engine = 'chromium' | 'firefox' | 'webkit';

const asked: Record<Engine, (standard: number) => LaunchOptions> = {
  chromium: standard => ({args: [`--blink-settings=defaultFontSize=${standard}`]}),
  firefox: standard => ({
    firefoxUserPrefs: {'font.size.variable.x-western': standard, 'font.size.variable.x-unicode': standard}
  }),
  webkit: () => ({})
};

export const readersText = {
  setTo: (standard: number, browserName: Engine): LaunchOptions => asked[browserName](standard)
};
