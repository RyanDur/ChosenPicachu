import {waitFor} from '@testing-library/react';
import type {Page} from '@page';
import {freshBrowser} from '@__test_support/freshBrowser';

const keysHeardBy = (page: Page): readonly (string | null)[] => {
  const keys: (string | null)[] = [];
  page.addEventListener('storage', ({key}) => keys.push(key));
  return keys;
};

describe('a fresh browser', () => {
  test('should tell the other tabs what one tab writes', async () => {
    const browser = freshBrowser();
    const heard = keysHeardBy(browser.tab());

    browser.tab().localStorage.setItem('theme', 'dark');

    await waitFor(() => expect(heard).toEqual(['theme']));
  });

  test('should tell the other tabs what one tab removes', async () => {
    const browser = freshBrowser();
    const page = browser.tab();
    const heard = keysHeardBy(browser.tab());
    page.localStorage.setItem('theme', 'dark');
    await waitFor(() => expect(heard).toEqual(['theme']));

    page.localStorage.removeItem('theme');

    await waitFor(() => expect(heard).toEqual(['theme', 'theme']));
  });

  test('should not tell a tab what it writes itself', async () => {
    const browser = freshBrowser();
    const page = browser.tab();
    const heard = keysHeardBy(page);
    const heardElsewhere = keysHeardBy(browser.tab());

    page.localStorage.setItem('theme', 'dark');

    await waitFor(() => expect(heardElsewhere).toEqual(['theme']));
    expect(heard).toEqual([]);
  });

  test('should share what is stored between its tabs', () => {
    const browser = freshBrowser();

    browser.tab().localStorage.setItem('theme', 'dark');

    expect(browser.tab().localStorage.getItem('theme')).toBe('dark');
  });

  test('should keep a tab’s session to that tab', () => {
    const browser = freshBrowser();
    const page = browser.tab();

    page.sessionStorage.setItem('theme', 'dark');

    expect(page.sessionStorage.getItem('theme')).toBe('dark');
    expect(browser.tab().sessionStorage.getItem('theme')).toBeNull();
  });
});
