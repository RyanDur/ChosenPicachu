import type {Page} from '@playwright/test';

export const cssSupport = {
  has: (page: Page, property: string, value: string): Promise<boolean> =>
    page.evaluate(([named, given]) => CSS.supports(named, given), [property, value])
};
