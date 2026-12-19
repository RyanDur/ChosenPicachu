import {refusingStorage} from '@__test_support/refusingStorage';
import {fillTheRoomLeft} from '../../__test_support/fillTheRoomLeft';
import {keptSignIn} from '../keptSignIn';

const noon = Date.UTC(2026, 11, 19, 12);
const signedIn = {token: 'lio_madeUp', name: 'Ryan_D', ends: noon + 1};
const another = {token: 'lio_another', name: 'Grace', ends: noon + 1};

const closeTheTab = (): void => window.sessionStorage.clear();

const nameKept = (at = noon): string | null => keptSignIn.readFrom(window, at).map(({name}) => name).orNull();

describe('the sign-in kept in this browser', () => {
  beforeEach(() => {
    window.sessionStorage.clear();
    window.localStorage.clear();
  });

  test('should be nobody to begin with', () => {
    expect(nameKept()).toBeNull();
  });

  test('should be the player who signed in', () => {
    keptSignIn.writeTo(window, signedIn, false);

    expect(keptSignIn.readFrom(window, noon).orNull()).toEqual({...signedIn, kept: false});
  });

  test('should tell a sign-in kept on this computer from one that ends with the tab', () => {
    keptSignIn.writeTo(window, signedIn, true);

    expect(keptSignIn.readFrom(window, noon).map(({kept}) => kept).orNull()).toBe(true);
  });

  test('should end with the tab', () => {
    keptSignIn.writeTo(window, signedIn, false);

    closeTheTab();

    expect(nameKept()).toBeNull();
  });

  test('should outlast the tab when the player asked to be kept signed in', () => {
    keptSignIn.writeTo(window, signedIn, true);

    closeTheTab();

    expect(nameKept()).toBe('Ryan_D');
  });

  test('should no longer outlast the tab when the next player did not ask', () => {
    keptSignIn.writeTo(window, signedIn, true);
    keptSignIn.writeTo(window, another, false);

    closeTheTab();

    expect(nameKept()).toBeNull();
  });

  test('should be the last player when one kept on the computer follows one in the tab', () => {
    keptSignIn.writeTo(window, signedIn, false);
    keptSignIn.writeTo(window, another, true);

    expect(nameKept()).toBe('Grace');
  });

  test('should be over when Lichess said it ends', () => {
    keptSignIn.writeTo(window, signedIn, true);

    expect(nameKept(signedIn.ends)).toBeNull();
  });

  test('should be the player kept on the computer when the tab’s own sign-in is over', () => {
    keptSignIn.writeTo(window, another, true);
    window.sessionStorage.setItem(keptSignIn.storageKey, JSON.stringify({...signedIn, ends: noon}));

    expect(nameKept()).toBe('Grace');
  });

  test('should be nobody when what was kept cannot be read', () => {
    keptSignIn.writeTo(window, signedIn, true);
    window.localStorage.setItem(keptSignIn.storageKey, '{"token":');

    expect(nameKept()).toBeNull();
  });

  test('should be nobody once forgotten, in the tab and on the computer', () => {
    keptSignIn.writeTo(window, signedIn, true);

    keptSignIn.forgetIn(window);

    expect(nameKept()).toBeNull();
  });

  test('should say so when the browser keeps nothing', () => {
    expect(keptSignIn.writeTo(refusingStorage.browser, signedIn, true).either(() => 'kept', why => why)).toBe('blocked');
  });

  test('should say the browser is full when there is no more room', () => {
    fillTheRoomLeft();

    expect(keptSignIn.writeTo(window, signedIn, true).either(() => 'kept', why => why)).toBe('full');
  });

  test('should have no room where a few words fit and a sign-in does not', () => {
    window.localStorage.setItem('a few words', 'x'.repeat(100));
    fillTheRoomLeft();
    window.localStorage.removeItem('a few words');

    expect(keptSignIn.hasRoomIn(window, true).either(() => 'room', why => why)).toBe('full');
  });

  test('should be nobody when the browser keeps nothing', () => {
    expect(keptSignIn.readFrom(refusingStorage.browser, noon).orNull()).toBeNull();
  });
});
