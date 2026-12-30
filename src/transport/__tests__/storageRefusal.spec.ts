import {failure, tryCatch} from '@ryandur/sand';
import {freshBrowser, type FreshBrowser} from '@__test_support/freshBrowser';
import {storageRefusal} from '..';

const keepsWord = (browser: FreshBrowser) =>
  tryCatch(() => browser.tab().localStorage.setItem('word', 'hello'), storageRefusal.from).inspect();

describe('why the browser’s storage refused something', () => {
  test('should be that it is full when it has no room left', () => {
    const browser = freshBrowser();
    browser.fillsUp();

    expect(keepsWord(browser)).toEqual(failure('full').inspect());
  });

  test('should be that it is blocked when the browser lets the page keep nothing', () => {
    const browser = freshBrowser();
    browser.blocksStorage();

    expect(keepsWord(browser)).toEqual(failure('blocked').inspect());
  });
});
