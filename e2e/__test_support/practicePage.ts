import type {Locator, Page} from '@playwright/test';

export const practicePage = (page: Page) => {
  const practice = page.getByRole('region', {name: 'how I organize it'});
  return {
    practice,
    title: (concern: string): Locator => page.getByRole('heading', {name: `Practice ${concern}`, level: 1}),
    tab: (name: string): Locator =>
      page.getByRole('navigation', {name: 'practice'}).getByRole('link', {name}),
    link: (name: string): Locator => practice.getByRole('link', {name, exact: true}),
    tradeLink: (name: string): Locator => page.getByRole('region', {name: 'Where the page is made'}).getByRole('link', {name}),
    part: (name: string): Locator => practice.getByRole('heading', {name, level: 3}),
    figure: (caption: RegExp): Locator => practice.getByRole('figure', {name: caption}),
    wordIn: (figure: Locator, word: string): Locator => figure.getByText(word, {exact: true}),
    // a drawing is an image the caption speaks for, hidden from a reader's tools, so the count is of what shows
    drawingsShownIn: (figure: Locator): Locator => figure.getByRole('img', {includeHidden: true})
      .or(figure.getByRole('presentation', {includeHidden: true}))
      .filter({visible: true}),
    arrivesWithItsStylesOff: async (): Promise<void> => {
      await page.route('**/*.css', route => route.fulfill({contentType: 'text/css', body: ''}));
    }
  };
};
