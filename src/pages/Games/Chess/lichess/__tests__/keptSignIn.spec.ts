import type {Page} from '@page/pageWindow';
import {freshBrowser} from '@__test_support/freshBrowser';
import {storageRefused} from '@__test_support/storageRefused';
import {keptSignIn} from '../keptSignIn';

const noon = Date.UTC(2026, 11, 19, 12);
const given = ['board:play', 'follow:read'];
const signedIn = {token: 'lio_madeUp', name: 'Ryan_D', ends: noon + 1, permissions: given};
const another = {token: 'lio_another', name: 'Grace', ends: noon + 1, permissions: given};

const blockedTab = storageRefused.altogether(freshBrowser().tab());

const nameKept = (page: Page, at = noon): string | null =>
  keptSignIn.readFrom(page, at).map(({name}) => name).orNull();

describe('the sign-in kept in this browser', () => {
  test('should be nobody to begin with', () => {
    const page = freshBrowser().tab();
    expect(nameKept(page)).toBeNull();
  });

  test('should be the player who signed in', () => {
    const page = freshBrowser().tab();
    keptSignIn.writeTo(page, signedIn, false);

    expect(keptSignIn.readFrom(page, noon).orNull()).toEqual({...signedIn, kept: false});
  });

  test('should have been given only the games when it was kept before permissions were', () => {
    const page = freshBrowser().tab();
    const {token, name, ends} = signedIn;
    page.localStorage.setItem(keptSignIn.storageKey, JSON.stringify({token, name, ends}));

    expect(keptSignIn.readFrom(page, noon).orNull())
      .toEqual({token, name, ends, permissions: ['board:play'], kept: true});
  });

  test('should remember what is learned later about whose account it is', () => {
    const page = freshBrowser().tab();
    keptSignIn.writeTo(page, signedIn, true);

    keptSignIn.learnIn(page, {token: signedIn.token, isAChilds: true});

    expect(keptSignIn.readFrom(page, noon).orNull()).toEqual({...signedIn, isAChilds: true, kept: true});
  });

  test('should not take what is learned about one sign-in for another', () => {
    const page = freshBrowser().tab();
    keptSignIn.writeTo(page, another, true);

    keptSignIn.learnIn(page, {token: signedIn.token, isAChilds: true});

    expect(keptSignIn.readFrom(page, noon).orNull()).toEqual({...another, kept: true});
  });

  test('should tell a sign-in kept on this computer from one that ends with the tab', () => {
    const page = freshBrowser().tab();
    keptSignIn.writeTo(page, signedIn, true);

    expect(keptSignIn.readFrom(page, noon).map(({kept}) => kept).orNull()).toBe(true);
  });

  test('should end with the tab', () => {
    const browser = freshBrowser();
    const page = browser.tab();
    keptSignIn.writeTo(page, signedIn, false);

    expect(nameKept(browser.tab())).toBeNull();
  });

  test('should outlast the tab when the player asked to be kept signed in', () => {
    const browser = freshBrowser();
    const page = browser.tab();
    keptSignIn.writeTo(page, signedIn, true);

    expect(nameKept(browser.tab())).toBe('Ryan_D');
  });

  test('should no longer outlast the tab when the next player did not ask', () => {
    const browser = freshBrowser();
    const page = browser.tab();
    keptSignIn.writeTo(page, signedIn, true);
    keptSignIn.writeTo(page, another, false);

    expect(nameKept(browser.tab())).toBeNull();
  });

  test('should be the last player when one kept on the computer follows one in the tab', () => {
    const page = freshBrowser().tab();
    keptSignIn.writeTo(page, signedIn, false);
    keptSignIn.writeTo(page, another, true);

    expect(nameKept(page)).toBe('Grace');
  });

  test('should be over when Lichess said it ends', () => {
    const page = freshBrowser().tab();
    keptSignIn.writeTo(page, signedIn, true);

    expect(nameKept(page, signedIn.ends)).toBeNull();
  });

  test('should be the player kept on the computer when the tab’s own sign-in is over', () => {
    const page = freshBrowser().tab();
    keptSignIn.writeTo(page, another, true);
    page.sessionStorage.setItem(keptSignIn.storageKey, JSON.stringify({...signedIn, ends: noon}));

    expect(nameKept(page)).toBe('Grace');
  });

  test('should be nobody when what was kept cannot be read', () => {
    const page = freshBrowser().tab();
    keptSignIn.writeTo(page, signedIn, true);
    page.localStorage.setItem(keptSignIn.storageKey, '{"token":');

    expect(nameKept(page)).toBeNull();
  });

  test('should be nobody once forgotten, in the tab and on the computer', () => {
    const page = freshBrowser().tab();
    keptSignIn.writeTo(page, signedIn, true);

    keptSignIn.forgetIn(page);

    expect(nameKept(page)).toBeNull();
  });

  test('should say so when the browser keeps nothing', () => {
    expect(keptSignIn.writeTo(blockedTab, signedIn, true).either(() => 'kept', why => why)).toBe('blocked');
  });

  test('should say the browser is full when there is no more room', () => {
    const browser = freshBrowser();
    const page = browser.tab();
    browser.fillsUp();

    expect(keptSignIn.writeTo(page, signedIn, true).either(() => 'kept', why => why)).toBe('full');
  });

  test('should still be the player before when there is no room for the next', () => {
    const browser = freshBrowser();
    const page = browser.tab();
    keptSignIn.writeTo(page, signedIn, false);
    browser.fillsUp();

    keptSignIn.writeTo(page, another, true);

    expect(nameKept(page)).toBe('Ryan_D');
  });

  test('should have no room where a few words fit and a sign-in does not', () => {
    const browser = freshBrowser();
    const page = browser.tab();
    page.localStorage.setItem('a few words', 'x'.repeat(100));
    browser.fillsUp();
    page.localStorage.removeItem('a few words');

    expect(keptSignIn.hasRoomIn(page, true).either(() => 'room', why => why)).toBe('full');
  });

  test('should be nobody when the browser keeps nothing', () => {
    expect(keptSignIn.readFrom(blockedTab, noon).orNull()).toBeNull();
  });
});
