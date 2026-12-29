import {waitFor} from '@testing-library/react';
import type {Page} from '@page/pageWindow';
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

  test('should tell the other tabs what the value was and what it is now', async () => {
    const browser = freshBrowser();
    const page = browser.tab();
    const heard: (readonly [string | null, string | null])[] = [];
    browser.tab().addEventListener('storage', ({oldValue, newValue}) => heard.push([oldValue, newValue]));

    page.localStorage.setItem('theme', 'dark');
    page.localStorage.setItem('theme', 'light');
    page.localStorage.removeItem('theme');

    await waitFor(() => expect(heard).toEqual([[null, 'dark'], ['dark', 'light'], ['light', null]]));
  });

  test('should tell no tab of a write that changes nothing', async () => {
    const browser = freshBrowser();
    const page = browser.tab();
    const heard = keysHeardBy(browser.tab());

    page.localStorage.setItem('theme', 'dark');
    page.localStorage.setItem('theme', 'dark');
    page.localStorage.setItem('size', 'large');

    await waitFor(() => expect(heard).toContain('size'));
    expect(heard).toEqual(['theme', 'size']);
  });

  test('should tell no tab of removing what was never stored', async () => {
    const browser = freshBrowser();
    const page = browser.tab();
    const heard = keysHeardBy(browser.tab());

    page.localStorage.removeItem('theme');
    page.localStorage.setItem('size', 'large');

    await waitFor(() => expect(heard).toContain('size'));
    expect(heard).toEqual(['size']);
  });

  test('should refuse a write once filled up, however little room there was', () => {
    const browser = freshBrowser();
    const page = browser.tab();
    page.localStorage.setItem('a', 'x'.repeat(4_999_999));

    browser.fillsUp();

    expect(() => page.localStorage.setItem('b', 'x')).toThrow('The quota has been exceeded.');
  });

  test('should tell a listener once, however often it was added', async () => {
    const browser = freshBrowser();
    const page = browser.tab();
    const heard: (string | null)[] = [];
    const hear = ({key}: StorageEvent): void => void heard.push(key);
    page.addEventListener('storage', hear);
    page.addEventListener('storage', hear);

    browser.tab().localStorage.setItem('theme', 'dark');

    await waitFor(() => expect(heard).toContain('theme'));
    expect(heard).toEqual(['theme']);
  });

  test('should tell a page its reader comes back to that it is back, and not what it missed', async () => {
    const browser = freshBrowser();
    const page = browser.tab();
    const heard = keysHeardBy(page);
    const back: boolean[] = [];
    page.addEventListener('pageshow', ({persisted}) => back.push(persisted));
    await page.isLeftForAnotherPage();
    browser.tab().localStorage.setItem('theme', 'dark');

    await page.isBackAsItWasLeft();
    browser.tab().localStorage.setItem('size', 'large');

    await waitFor(() => expect(heard).toEqual(['size']));
    expect(back).toEqual([true]);
  });

  test('should tell only the tab that moves through its history', async () => {
    const browser = freshBrowser();
    const page = browser.tab();
    const moved: string[] = [];
    page.addEventListener('popstate', () => moved.push('this tab'));
    browser.tab().addEventListener('popstate', () => moved.push('another tab'));

    page.goesThroughHistoryTo('/games/');

    await expect.poll(() => moved).toEqual(['this tab']);
  });

  test('should show the address a tab went back to before it tells of the move', async () => {
    const page = freshBrowser().tab();
    const shown: string[] = [];
    page.addEventListener('popstate', () => shown.push(page.location.search));

    page.goesThroughHistoryTo('/gallery/?gallery-page=2');

    await expect.poll(() => shown).toEqual(['?gallery-page=2']);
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
