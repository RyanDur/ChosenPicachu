import type {Locator, Page} from '@playwright/test';

export const practicePage = (page: Page) => {
  const practice = page.getByRole('region', {name: 'how I organize it'});
  return {
    title: (concern: string): Locator => page.getByRole('heading', {name: `Practice ${concern}`, level: 1}),
    tab: (name: string): Locator =>
      page.getByRole('navigation', {name: 'practice'}).getByRole('link', {name}),
    link: (name: string): Locator => practice.getByRole('link', {name, exact: true}),
    tradeLink: (name: string): Locator => page.getByRole('region', {name: 'Where the page is made'}).getByRole('link', {name}),
    part: (name: string): Locator => practice.getByRole('heading', {name, level: 3})
  };
};
