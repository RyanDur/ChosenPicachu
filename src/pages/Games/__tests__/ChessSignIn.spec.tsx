import {Paths} from '@navigation';
import {signIn} from '../Chess/lichess/__test_support/signIn';

const openGame = `${Paths.games}?games-board=kept#chess-game`;

describe('signing in with Lichess', () => {
  beforeEach(() => {
    window.localStorage.clear();
    window.sessionStorage.clear();
  });

  test('should send the player to Lichess', async () => {
    const address = await signIn.leaves(Paths.games);

    expect(`${address.origin}${address.pathname}`).toBe('https://lichess.test/oauth');
    expect(address.searchParams.get('redirect_uri')).toBe('https://site.test/games/');
  });

  test('should not keep the player signed in unless they ask', async () => {
    signIn.gamesAt(Paths.games);

    await signIn.opens();

    expect(signIn.keptBox()).not.toBeChecked();
  });

  test('should show the name Lichess gives once the player is back', async () => {
    signIn.answers('Ryan_D');

    signIn.comesBack(await signIn.leaves(Paths.games), {code: 'given'});

    expect(await signIn.player('Ryan_D')).toBeVisible();
  });

  test('should say it is signing in until Lichess answers', async () => {
    signIn.keepsThePlayerWaiting();

    signIn.comesBack(await signIn.leaves(Paths.games), {code: 'given'});

    expect(await signIn.says('Signing in…')).toBeVisible();
  });

  test('should come back to the game the player left, with nothing of Lichess’s in the address', async () => {
    signIn.answers();

    signIn.comesBack(await signIn.leaves(openGame), {code: 'given'});
    await signIn.player('Ryan_D');

    expect(signIn.address()).toBe(openGame);
  });

  test('should end when the tab closes', async () => {
    (await signIn.signsIn()).closes();
    signIn.closesTheTab();

    signIn.gamesAt(Paths.games);

    expect(await signIn.opener()).toBeVisible();
  });

  test('should outlast the tab when the player asks to be kept signed in', async () => {
    (await signIn.signsIn(true)).closes();
    signIn.closesTheTab();

    signIn.gamesAt(Paths.games);

    expect(await signIn.player('Ryan_D')).toBeVisible();
  });

  test('should say the player declined, and drop the answer from the address', async () => {
    signIn.comesBack(await signIn.leaves(openGame), {error: 'access_denied'});

    expect(await signIn.says('You said no on Lichess, so you are still signed out.')).toBeVisible();
    expect(signIn.address()).toBe(openGame);
  });

  test('should say Lichess did not answer', async () => {
    signIn.isOutOfReach();

    signIn.comesBack(await signIn.leaves(Paths.games), {code: 'given'});

    expect(await signIn.says('Lichess did not answer, so you are still signed out. Try again in a minute.')).toBeVisible();
    expect(await signIn.opener()).toBeVisible();
  });

  test('should say Lichess is busy', async () => {
    signIn.answersWith(429);

    signIn.comesBack(await signIn.leaves(Paths.games), {code: 'given'});

    expect(await signIn.says('Lichess is busy, so you are still signed out. Try again in a minute.')).toBeVisible();
  });

  test('should refuse an answer to a question this tab did not ask', async () => {
    signIn.answers();

    signIn.gamesAt(`${Paths.games}?code=given&state=made-up`);

    expect(await signIn.says('Lichess could not sign you in. Try again.')).toBeVisible();
    expect(signIn.address()).toBe(Paths.games);
  });

  test('should stay on the page when the browser keeps nothing', async () => {
    const {leftFor} = signIn.gamesAt(Paths.games, signIn.keepsNothing);
    await signIn.opens();

    await signIn.goesOn();

    expect(await signIn.saysInTheDialog(
      'This browser does not let this site keep anything, so it cannot sign you in.')).toBeVisible();
    expect(leftFor).toEqual([]);
  });
});
