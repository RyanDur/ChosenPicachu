import {waitFor} from '@testing-library/react';
import {appAddress} from '@__test_support/appAddress';
import {Paths} from '@navigation';
import {timeLengths} from '@components/dates';
import {environment} from '@transport';
import {followedPlayers, lichessGame, lichessSignIn, playersAccess} from '@components/lichess/__test_support';
import {banners} from '@banners/Banners/__test_support/banners';
import {homePage} from '../../Home/__test_support/homePage';
import {chessGame} from '../Chess/ChessGame/__test_support/chessGame';
import {chessBoard} from '../Chess/ChessGame/ChessBoard/__test_support/chessBoard';
import {chessDashboard} from '../Chess/ChessClub/ChessDashboard/__test_support/chessDashboard';
import {newGame} from '../Chess/newGame/NewGame/__test_support/newGame';
import {playersTime} from '../Chess/__test_support/playersTime';
import {signIn} from '../Chess/seat/__test_support/signIn';
import {playerSeat} from '../Chess/seat/PlayerSeat/__test_support/playerSeat';

const {millisecondsInSecond} = timeLengths;

const openGame = `${Paths.games}?games-board=kept#chess-game`;

const fullSaid = 'This browser has no more room to keep your sign-in. Remove a game, or sign in without keeping it.';

beforeEach(() => followedPlayers.areAt([]));

describe('signing in with Lichess', () => {
  test('should send the player to Lichess', async () => {
    const {address} = await signIn.leaves(Paths.games);

    expect(`${address.origin}${address.pathname}`).toBe('https://lichess.test/oauth');
    expect(address.searchParams.get('redirect_uri')).toBe('https://site.test/games/');
  });

  test('should ask Lichess for no player by name', async () => {
    const {address} = await signIn.leaves(Paths.games);

    expect(address.searchParams.has('username')).toBe(false);
  });

  test('should not keep the player signed in unless they ask', async () => {
    signIn.gamesAt(Paths.games);

    await signIn.opens();

    expect(signIn.keptBox()).not.toBeChecked();
  });

  test('should show the name Lichess gives once the player is back', async () => {
    lichessSignIn.answers('Ryan_D');

    signIn.comesBack(await signIn.leaves(Paths.games), {code: 'given'});

    expect(await signIn.player('Ryan_D')).toBeVisible();
  });

  test('should say it is signing in until Lichess answers', async () => {
    lichessSignIn.keepsPlayerWaiting();

    signIn.comesBack(await signIn.leaves(Paths.games), {code: 'given'});

    expect(await playerSeat.announces('Signing in…')).toBeVisible();
  });

  test('should come back to the game the player left, with nothing of Lichess’s in the address', async () => {
    lichessSignIn.answers();

    signIn.comesBack(await signIn.leaves(openGame), {code: 'given'});
    await signIn.player('Ryan_D');

    expect(signIn.address()).toBe(openGame);
  });

  test('should come back to the move the player made before they left', async () => {
    lichessSignIn.answers('Ryan_D');
    const trip = await signIn.leaves(`${Paths.games}?games-board=new`, false, signIn.siteBrowser(), async () => {
      await chessGame.whitePlays();
      await signIn.opens();
    });

    signIn.comesBack(trip, {code: 'given'});
    await signIn.player('Ryan_D');

    expect(await chessBoard.nameOf('e4')).toBe('e4, white pawn');
    expect(signIn.address()).not.toContain('games-board=new');
  });

  test('should open the board of a game whose address asked the player to sign in', async () => {
    const theirGame = `${Paths.games}?games-board=Xe0KZgVJ#chess-game`;
    const streams = lichessGame.streamsAt(environment.lichessDomain);
    lichessSignIn.answers('Ryan_D');
    const trip = await signIn.leaves(theirGame, false, signIn.siteBrowser(), chessDashboard.asksToSignIn);

    signIn.comesBack(trip, {code: 'given'});
    (await streams.live()).sends(lichessGame.full('e2e4', {side: 'black'}));

    await waitFor(async () => expect(await chessBoard.nameOf('e4')).toBe('e4, white pawn'));
    expect(await chessGame.said('Your move. You play black.')).toBeVisible();
    expect(signIn.address()).toBe(theirGame);
  });

  test('should sign in a player who was at Lichess when the site was published, back where they left', async () => {
    lichessSignIn.answers();

    signIn.comesBack(signIn.leftBeforePublish(openGame), {code: 'given'});
    await signIn.player('Ryan_D');

    expect(signIn.address()).toBe(openGame);
  });

  test('should ask Lichess for access with the secret from before, and the address Lichess was to send the player to', async () => {
    lichessSignIn.answers();
    const asked = lichessSignIn.accessAskedFor();

    signIn.comesBack(signIn.leftBeforePublish(openGame), {code: 'given'});
    await signIn.player('Ryan_D');

    expect(asked).toEqual([expect.objectContaining({
      code: 'given', code_verifier: 'kept-in-the-tab', redirect_uri: 'https://site.test/games/'
    })]);
  });

  test('should leave Lichess’s answer out of the tab’s history', async () => {
    lichessSignIn.answers();
    signIn.comesBackAfter(Paths.home, await signIn.leaves(Paths.games), {code: 'given'});
    await signIn.player('Ryan_D');

    await appAddress.back();

    expect(signIn.address()).toBe(Paths.home);
  });

  test('should end when the tab closes', async () => {
    const {closes, visitsInNewTab} = await signIn.succeeds();
    closes();

    visitsInNewTab(Paths.games);

    expect(await signIn.opener()).toBeVisible();
  });

  test('should outlast the tab when the player asks to be kept signed in', async () => {
    const {closes, visitsInNewTab} = await signIn.succeeds(true);
    closes();

    visitsInNewTab(Paths.games);

    expect(await signIn.player('Ryan_D')).toBeVisible();
  });

  test('should say the player declined, and drop the answer from the address', async () => {
    signIn.comesBack(await signIn.leaves(openGame), {error: 'access_denied'});

    expect(await banners.says('You said no on Lichess, so you are still signed out.')).toBeVisible();
    expect(signIn.address()).toBe(openGame);
  });

  test('should still offer to sign in once the player has declined', async () => {
    signIn.comesBack(await signIn.leaves(openGame), {error: 'access_denied'});

    expect(await signIn.opener()).toBeVisible();
  });

  test('should say Lichess did not answer', async () => {
    lichessSignIn.isOutOfReach();

    signIn.comesBack(await signIn.leaves(Paths.games), {code: 'given'});

    expect(await banners.says('Lichess did not answer, so you are still signed out. Try again in a minute.'))
      .toBeVisible();
    expect(await signIn.opener()).toBeVisible();
  });

  test('should say Lichess is busy', async () => {
    lichessSignIn.answersWith(429);

    signIn.comesBack(await signIn.leaves(Paths.games), {code: 'given'});

    expect(await banners.says('Lichess is busy, so you are still signed out. Try again in a minute.')).toBeVisible();
  });

  test('should refuse an answer to a question this tab did not ask', async () => {
    lichessSignIn.answers();

    signIn.gamesAt(`${Paths.games}?code=given&state=made-up`);

    expect(await banners.says('Lichess could not sign you in. Try again.')).toBeVisible();
    expect(signIn.address()).toBe(Paths.games);
  });

  test('should take back the access of a sign-in it replaces', async () => {
    const taken = playersAccess.taken();
    lichessSignIn.answers();
    const left = await signIn.leaves(Paths.games, true);
    signIn.keptByAnotherTab(left, 'Grace', 'lio_another');

    signIn.comesBack(left, {code: 'given'});
    await signIn.player('Ryan_D');

    await waitFor(() => expect(taken).toEqual(['Bearer lio_another']));
  });

  test('should not tell a player who is signed in that Lichess could not sign them in', async () => {
    const {closes, visitsAgain} = await signIn.succeeds();
    closes();

    visitsAgain(`${Paths.games}?code=again&state=used-before`);
    await signIn.player('Ryan_D');

    await waitFor(() => expect(signIn.address()).toBe(Paths.games));
    expect(banners.saysIfAny('Lichess could not sign you in. Try again.')).toBeNull();
    expect(banners.saysIfAny('Lichess could not approve this. Try again.')).toBeNull();
  });

  test('should sign in for the tab where the browser keeps only what the tab needs', async () => {
    lichessSignIn.answers();

    signIn.comesBack(await signIn.leaves(Paths.games), {code: 'given'}, signIn.keepsOnlyForTab);

    expect(await signIn.player('Ryan_D')).toBeVisible();
  });

  test('should not leave for Lichess when the browser will not keep the sign-in the player asked to keep', async () => {
    const {leftFor} = signIn.gamesAt(Paths.games, signIn.keepsOnlyForTab);
    await signIn.opens();
    await signIn.asksToBeKept();

    await signIn.goesOn();

    expect(await signIn.saysInDialog(
      'This browser does not let this site keep your sign-in, so it cannot sign you in.')).toBeVisible();
    expect(leftFor()).toEqual([]);
  });

  test('should stay on the page and keep nothing when a full browser is asked to keep the sign-in', async () => {
    const browser = signIn.siteBrowser();
    browser.fillsUp();
    const {leftFor, page} = signIn.gamesAt(Paths.games, signIn.asItIs, browser);
    const entries = page.localStorage.length;
    await signIn.opens();
    await signIn.asksToBeKept();

    await signIn.goesOn();

    expect(await signIn.saysInDialog(fullSaid)).toBeVisible();
    expect(leftFor()).toEqual([]);
    expect(page.localStorage).toHaveLength(entries);
    expect(page.sessionStorage).toHaveLength(0);
  });

  test('should go on to Lichess from a full browser that is not asked to keep the sign-in', async () => {
    const browser = signIn.siteBrowser();
    browser.fillsUp();

    const {address} = await signIn.leaves(Paths.games, false, browser);

    expect(address.pathname).toBe('/oauth');
  });

  test('should say the browser is full when it filled up while the player was at Lichess', async () => {
    lichessSignIn.answers();
    playersAccess.taken();
    const left = await signIn.leaves(Paths.games, true);
    left.browser.fillsUp();

    signIn.comesBack(left, {code: 'given'});

    expect(await banners.says(fullSaid)).toBeVisible();
  });

  test('should stay on the page and keep nothing when the page is not secure', async () => {
    const {leftFor, page} = signIn.gamesAt(Paths.games, signIn.notSecure);
    await signIn.opens();

    await signIn.goesOn();

    expect(await signIn.saysInDialog(
      'Signing in needs a secure page, one whose address starts with https.')).toBeVisible();
    expect(leftFor()).toEqual([]);
    expect(page.sessionStorage).toHaveLength(0);
  });

  test('should no longer say what Lichess will ask once the browser will not keep the sign-in', async () => {
    signIn.gamesAt(Paths.games, signIn.keepsNothing);
    await signIn.opens();
    expect(signIn.accessNote()).toBeVisible();

    await signIn.goesOn();

    await waitFor(() => expect(signIn.accessNote()).not.toBeInTheDocument());
  });

  test('should say what Lichess will ask when the player tries again without asking to be kept', async () => {
    signIn.gamesAt(Paths.games, signIn.keepsOnlyForTab);
    await signIn.opens();
    await signIn.asksToBeKept();
    await signIn.goesOn();
    await waitFor(() => expect(signIn.accessNote()).not.toBeInTheDocument());
    await signIn.asksNotToBeKept();

    await signIn.goesOn();

    await waitFor(() => expect(signIn.accessNote()).toBeVisible());
  });

  test('should say what Lichess will ask when the dialog is opened again', async () => {
    signIn.gamesAt(Paths.games, signIn.keepsNothing);
    await signIn.opens();
    await signIn.goesOn();
    await waitFor(() => expect(signIn.accessNote()).not.toBeInTheDocument());
    await signIn.cancels();

    await signIn.opens();

    expect(signIn.accessNote()).toBeVisible();
  });

  test('should say the browser will not keep the sign-in when it refuses after Lichess has answered', async () => {
    playersAccess.taken();
    lichessSignIn.answers();
    const left = await signIn.leaves(Paths.games, true);

    signIn.comesBack(left, {code: 'given'}, signIn.keepsOnlyForTab);

    expect(await banners.says(
      'This browser does not let this site keep your sign-in, so it cannot sign you in.')).toBeVisible();
  });

  test('should take back the new access when the browser will not keep the sign-in', async () => {
    const taken = playersAccess.taken();
    lichessSignIn.answers();
    const left = await signIn.leaves(Paths.games, true);

    signIn.comesBack(left, {code: 'given'}, signIn.keepsOnlyForTab);

    await waitFor(() => expect(taken).toEqual(['Bearer lio_madeUp']));
  });

  test('should keep nothing of a first sign-in the browser has no room for', async () => {
    playersAccess.taken();
    lichessSignIn.answers();
    const left = await signIn.leaves(Paths.games, true);
    left.browser.fillsUp();
    const {closes, visitsAgain} = signIn.comesBack(left, {code: 'given'});
    await banners.says(fullSaid);
    closes();

    visitsAgain(Paths.games);

    expect(await signIn.opener()).toBeVisible();
  });

  test('should leave the player before signed in when the browser has no room for the next', async () => {
    const taken = playersAccess.taken();
    lichessSignIn.answers('Ryan_D');
    const left = await signIn.leaves(Paths.games, true);
    signIn.keptByAnotherTab(left, 'Iris', 'lio_iris');
    left.browser.fillsUp();

    signIn.comesBack(left, {code: 'given'});

    expect(await banners.says(fullSaid)).toBeVisible();
    await waitFor(() => expect(taken).toEqual(['Bearer lio_madeUp']));
    expect(await signIn.player('Iris')).toBeVisible();
  });

  test('should sign in as the one Lichess names when another tab signed someone in meanwhile', async () => {
    const taken = playersAccess.taken();
    lichessSignIn.answers('Ryan_D');
    const left = await signIn.leaves(Paths.games, true);
    signIn.keptByAnotherTab(left, 'Iris', 'lio_iris');

    signIn.comesBack(left, {code: 'given'});

    expect(await signIn.player('Ryan_D')).toBeVisible();
    await waitFor(() => expect(taken).toEqual(['Bearer lio_iris']));
  });

  test('should say Lichess did not answer when another tab signed someone in meanwhile', async () => {
    lichessSignIn.isOutOfReach();
    const left = await signIn.leaves(Paths.games, true);
    signIn.keptByAnotherTab(left, 'Iris', 'lio_iris');

    signIn.comesBack(left, {code: 'given'});

    expect(await banners.says('Lichess did not answer, so it did not sign you in. Try again in a minute.'))
      .toBeVisible();
    expect(await signIn.player('Iris')).toBeVisible();
  });

  test('should say Lichess is busy when another tab signed someone in meanwhile', async () => {
    lichessSignIn.answersWith(429);
    const left = await signIn.leaves(Paths.games, true);
    signIn.keptByAnotherTab(left, 'Iris', 'lio_iris');

    signIn.comesBack(left, {code: 'given'});

    expect(await banners.says('Lichess is busy, so it did not sign you in. Try again in a minute.')).toBeVisible();
    expect(await signIn.player('Iris')).toBeVisible();
  });

  test('should say Lichess refused when another tab signed someone in meanwhile', async () => {
    lichessSignIn.answersWith(400);
    const left = await signIn.leaves(Paths.games, true);
    signIn.keptByAnotherTab(left, 'Iris', 'lio_iris');

    signIn.comesBack(left, {code: 'given'});

    expect(await banners.says('Lichess could not sign you in. Try again.')).toBeVisible();
    expect(await signIn.player('Iris')).toBeVisible();
  });

  test('should say the browser will not keep the sign-in when another tab signed someone in meanwhile', async () => {
    playersAccess.taken();
    lichessSignIn.answers();
    const left = await signIn.leaves(Paths.games, true);
    signIn.keptByAnotherTab(left, 'Iris', 'lio_iris');

    signIn.comesBack(left, {code: 'given'}, signIn.keepsNothingMore);

    expect(await banners.says('This browser does not let this site keep your sign-in, so it cannot sign you in.'))
      .toBeVisible();
    expect(await signIn.player('Iris')).toBeVisible();
  });

  describe('when Lichess is slow', () => {
    const noAnswer = 'Lichess did not answer, so you are still signed out. Try again in a minute.';

    const comesBackToSilence = async (asked: Promise<void>) => {
      const left = await signIn.leaves(Paths.games);
      const {time, passes} = playersTime.stepped();
      signIn.comesBack(left, {code: 'given'}, signIn.asItIs, time);
      await asked;
      return {passes};
    };

    test('should say Lichess did not answer after ten seconds', async () => {
      const {asked} = lichessSignIn.keepsPlayerWaiting();
      const {passes} = await comesBackToSilence(asked);

      await passes(10 * millisecondsInSecond - 1);
      expect(banners.saysIfAny(noAnswer)).toBeNull();
      await passes(1);

      expect(await banners.says(noAnswer)).toBeVisible();
    });

    test('should take back the access when Lichess gives no name after ten seconds', async () => {
      const taken = playersAccess.taken();
      const {asked} = lichessSignIn.keepsNameBack();
      const {passes} = await comesBackToSilence(asked);

      await passes(10 * millisecondsInSecond - 1);
      expect(taken).toEqual([]);
      await passes(1);

      await waitFor(() => expect(taken).toEqual(['Bearer lio_madeUp']));
    });

    test('should say Lichess did not answer when it gives no name after ten seconds', async () => {
      playersAccess.taken();
      const {asked} = lichessSignIn.keepsNameBack();
      const {passes} = await comesBackToSilence(asked);

      await passes(10 * millisecondsInSecond - 1);
      expect(banners.saysIfAny(noAnswer)).toBeNull();
      await passes(1);

      expect(await banners.says(noAnswer)).toBeVisible();
    });
  });

  test('should stay on the page when the browser keeps nothing', async () => {
    const {leftFor} = signIn.gamesAt(Paths.games, signIn.keepsNothing);
    await signIn.opens();

    await signIn.goesOn();

    expect(await signIn.saysInDialog(
      'This browser does not let this site keep your sign-in, so it cannot sign you in.')).toBeVisible();
    expect(leftFor()).toEqual([]);
  });
});

describe('a sign-in that ran out since the last visit', () => {
  const ended = 'Your Lichess sign-in has ended. Sign in again.';

  test('should be said when the page opens, and the player can sign in again', async () => {
    const browser = signIn.siteBrowser();
    await signIn.ranOutSinceLastVisit({browser});

    signIn.gamesAt(Paths.games, signIn.asItIs, browser);

    expect(await banners.says(ended)).toBeVisible();
    expect(await signIn.opener()).toBeVisible();
  });

  test('should not be said again on the next visit', async () => {
    const browser = signIn.siteBrowser();
    await signIn.ranOutSinceLastVisit({browser});
    const visit = signIn.gamesAt(Paths.games, signIn.asItIs, browser);
    await banners.says(ended);
    visit.closes();

    visit.visitsInNewTab(Paths.games);

    await signIn.opener();
    expect(banners.saysIfAny(ended)).toBeNull();
  });

  test('should not be said to a player back from signing in again', async () => {
    lichessSignIn.answers();
    const trip = await signIn.leaves(Paths.games, true);
    await signIn.ranOutSinceLastVisit(trip);

    signIn.comesBack(trip, {code: 'given'});

    expect(await signIn.player('Ryan_D')).toBeVisible();
    expect(banners.saysIfAny(ended)).toBeNull();
  });

  test('should be said beside the player’s no, when they declined to sign in again', async () => {
    const trip = await signIn.leaves(Paths.games, true);
    await signIn.ranOutSinceLastVisit(trip);

    signIn.comesBack(trip, {error: 'access_denied'});

    expect(await banners.says(ended)).toBeVisible();
    expect(await banners.says('You said no on Lichess, so you are still signed out.')).toBeVisible();
  });

  test('should be said beside the reason, when Lichess could not sign the player in again', async () => {
    const trip = await signIn.leaves(Paths.games, true);
    lichessSignIn.answersWith(429);
    await signIn.ranOutSinceLastVisit(trip);

    signIn.comesBack(trip, {code: 'given'});

    expect(await banners.says('Lichess is busy, so you are still signed out. Try again in a minute.')).toBeVisible();
    expect(await banners.says(ended)).toBeVisible();
  });
});

describe('leaving the Games page', () => {
  test('should listen only while the player is there', async () => {
    const {page} = signIn.gamesAt(Paths.home);
    await homePage.arrived();
    const before = page.listenersInAll();

    await signIn.goesTo('Games');
    await signIn.opener();
    expect(page.listenersInAll()).toBeGreaterThan(before);

    await signIn.goesTo('Home');

    await waitFor(() => expect(page.listenersInAll()).toBe(before));
  });
});

describe('leaving the Games page before Lichess has answered', () => {
  const backBeforeAnswer = async () => {
    const {lets} = lichessSignIn.holdsItsAnswer();
    signIn.comesBack(await signIn.leaves(Paths.games), {code: 'given'});
    await playerSeat.announces('Signing in…');
    await signIn.goesTo('Home');
    await signIn.goesTo('Games');
    await signIn.opener();
    return lets;
  };

  test('should name the player who is back on the page when Lichess answers', async () => {
    const lets = await backBeforeAnswer();

    lets.answer();

    expect(await signIn.player('Ryan_D')).toBeVisible();
  });

  test('should still offer to sign in, and say why, when Lichess refuses', async () => {
    const lets = await backBeforeAnswer();

    lets.refuse();

    expect(await banners.says('Lichess could not sign you in. Try again.')).toBeVisible();
    expect(await signIn.opener()).toBeVisible();
  });
});

describe('signing out of Lichess', () => {
  test('should say the sign-in is for this tab only', async () => {
    await signIn.succeeds();

    await signIn.opensAccount();

    expect(signIn.signedInLine()).toContain('as Ryan_D, for this tab only.');
  });

  test('should say the sign-in is kept on this computer', async () => {
    await signIn.succeeds(true);

    await signIn.opensAccount();

    expect(signIn.signedInLine()).toContain('as Ryan_D, and kept signed in on this computer.');
  });

  test('should offer to sign in again, where the keyboard already is', async () => {
    playersAccess.taken();
    await signIn.succeeds();
    await signIn.opensAccount();

    await signIn.signsOut();

    expect(await signIn.opener()).toHaveFocus();
  });

  test('should leave the player where they were when another tab signs in and out', async () => {
    playersAccess.taken();
    const browser = signIn.siteBrowser();
    signIn.keptByAnotherTab({browser}, 'Ryan_D', 'lio_madeUp');
    signIn.gamesAt(Paths.games, signIn.asItIs, browser);
    await signIn.opensAccount();
    await signIn.signsOut();
    await newGame.tabsToStartHere();

    signIn.keptByAnotherTab({browser}, 'Ryan_D', 'lio_madeUp');
    await signIn.player('Ryan_D');
    signIn.signsOutInAnotherTab({browser});

    expect(await signIn.opener()).toBeVisible();
    expect(await newGame.startHere()).toHaveFocus();
  });

  test('should show nobody signed in when the player comes back to a page after another tab signed out', async () => {
    const browser = signIn.siteBrowser();
    signIn.keptByAnotherTab({browser}, 'Ryan_D', 'lio_madeUp');
    const {page} = signIn.gamesAt(Paths.games, signIn.asItIs, browser);
    await signIn.player('Ryan_D');
    await page.isLeftForAnotherPage();
    signIn.signsOutInAnotherTab({browser});

    await page.isBackAsItWasLeft();

    expect(await signIn.opener()).toBeVisible();
  });

  test('should take this site’s access to the account away', async () => {
    const taken = playersAccess.taken();
    await signIn.succeeds();
    await signIn.opensAccount();

    await signIn.signsOut();

    await waitFor(() => expect(taken).toEqual(['Bearer lio_madeUp']));
  });

  test('should sign out a player another tab kept on this computer too, and take their access away', async () => {
    const taken = playersAccess.taken();
    signIn.keptByAnotherTab(await signIn.succeeds(), 'Grace', 'lio_another');
    await signIn.opensAccount();

    await signIn.signsOut();

    expect(await signIn.opener()).toBeVisible();
    await waitFor(() => expect(taken).toEqual(['Bearer lio_madeUp', 'Bearer lio_another']));
  });

  test('should take both accesses away from a player signed in twice', async () => {
    const taken = playersAccess.taken();
    signIn.keptByAnotherTab(await signIn.succeeds(), 'Ryan_D', 'lio_second');
    await signIn.opensAccount();

    await signIn.signsOut();

    await waitFor(() => expect(taken).toEqual(['Bearer lio_madeUp', 'Bearer lio_second']));
  });

  test('should still be signed out on the next visit after signing out a player signed in twice', async () => {
    playersAccess.taken();
    const visit = await signIn.succeeds();
    signIn.keptByAnotherTab(visit, 'Ryan_D', 'lio_second');
    await signIn.opensAccount();
    await signIn.signsOut();
    visit.closes();

    visit.visitsAgain(Paths.games);

    expect(await signIn.opener()).toBeVisible();
  });

  test('should still be signed out on the next visit', async () => {
    playersAccess.taken();
    const {closes, visitsAgain} = await signIn.succeeds(true);
    await signIn.opensAccount();
    await signIn.signsOut();
    closes();

    visitsAgain(Paths.games);

    expect(await signIn.opener()).toBeVisible();
  });

  test('should sign out here even when Lichess does not answer', async () => {
    lichessSignIn.keepsAccess();
    await signIn.succeeds();
    await signIn.opensAccount();

    await signIn.signsOut();

    expect(await signIn.opener()).toBeVisible();
  });

  test('should sign out here even when the browser will not forget the sign-in', async () => {
    playersAccess.taken();
    lichessSignIn.answers();
    signIn.comesBack(await signIn.leaves(Paths.games, true), {code: 'given'}, signIn.forgetsNothing);
    await signIn.opensAccount();

    await signIn.signsOut();

    expect(await signIn.opener()).toBeVisible();
  });

  test('should still be signed out on the next visit after going on to Lichess to sign out there', async () => {
    playersAccess.taken();
    const {closes, visitsAgain, leftFor} = await signIn.succeeds(true);
    await signIn.opensAccount();
    await signIn.signsOutOfBoth();
    await waitFor(() => expect(leftFor()).toEqual(['https://lichess.test/logout']));
    closes();

    visitsAgain(Paths.games);

    expect(await signIn.opener()).toBeVisible();
  });

  test('should go on to Lichess’s sign-out page, signed out here', async () => {
    const taken = playersAccess.taken();
    const {leftFor} = await signIn.succeeds();
    await signIn.opensAccount();

    await signIn.signsOutOfBoth();

    await waitFor(() => expect(leftFor()).toEqual(['https://lichess.test/logout']));
    expect(taken).toEqual(['Bearer lio_madeUp']);
    expect(await signIn.opener()).toBeVisible();
  });

  test('should go on to Lichess even when it kept this site’s access', async () => {
    lichessSignIn.keepsAccess();
    const {leftFor} = await signIn.succeeds();
    await signIn.opensAccount();

    await signIn.signsOutOfBoth();

    await waitFor(() => expect(leftFor()).toEqual(['https://lichess.test/logout']));
  });

  describe('when Lichess is slow', () => {
    test('should go on to Lichess after two seconds without an answer', async () => {
      lichessSignIn.leavesAccessUnanswered();
      const {time, passes} = playersTime.stepped();
      const {leftFor} = await signIn.succeeds(false, time);
      await signIn.opensAccount();

      await signIn.signsOutOfBoth();
      await passes(2 * millisecondsInSecond - 1);
      expect(leftFor()).toEqual([]);
      await passes(1);

      await waitFor(() => expect(leftFor()).toEqual(['https://lichess.test/logout']));
    });

    test('should go on to Lichess only once when it has answered', async () => {
      playersAccess.taken();
      const {time, passes} = playersTime.stepped();
      const {leftFor} = await signIn.succeeds(false, time);
      await signIn.opensAccount();

      await signIn.signsOutOfBoth();
      await waitFor(() => expect(leftFor()).toHaveLength(1));
      await passes(3 * millisecondsInSecond);

      expect(leftFor()).toEqual(['https://lichess.test/logout']);
    });
  });
});
