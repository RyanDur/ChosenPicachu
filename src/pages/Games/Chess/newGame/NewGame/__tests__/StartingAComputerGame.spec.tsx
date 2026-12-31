import {waitFor} from '@testing-library/react';
import {Paths} from '@navigation';
import {FreshBrowser} from '@__test_support/freshBrowser';
import {followedPlayers} from '@components/lichess/__test_support';
import {banners} from '@banners/Banners/__test_support/banners';
import {newGame} from '../__test_support/newGame';
import {chessBoard} from '../../../ChessGame/ChessBoard/__test_support/chessBoard';
import {gameMenu} from '../../../gameMenu/GameMenu/__test_support/gameMenu';
import {keptGames} from '../../../keptGames';
import {signIn} from '../../../seat/__test_support/signIn';

const onePlayer = `${Paths.games}?games-players=1`;

const signedIn = async () => {
  const visit = await signIn.succeeds(true);
  await newGame.forOnePlayer();
  return visit;
};

const keptIn = (browser: FreshBrowser) => keptGames.readFrom(browser.tab()).map(({games}) => games).orElse([]);

beforeEach(() => followedPlayers.areAt([]));

describe('choosing a new game', () => {
  test('should be for two players, at level 3 with either color, until the player chooses', async () => {
    signIn.gamesAt(Paths.games);

    expect(await newGame.says('Both players share this screen. The game is kept as an anonymous board. ' +
      'Sign in first to keep it as yours.')).toBeVisible();
    expect(await newGame.level('3')).toBeChecked();
    expect(await newGame.color('either')).toBeChecked();
  });

  test('should offer no level or color to two players', async () => {
    signIn.gamesAt(Paths.games);

    expect(await newGame.level('3')).toBeDisabled();
    expect(await newGame.color('white')).toBeDisabled();
  });

  test('should let a player choose the level and the color before signing in', async () => {
    signIn.gamesAt(Paths.games);
    await newGame.forOnePlayer();

    await newGame.atLevel('5');
    await newGame.playing('black');

    expect(await newGame.level('5')).toBeChecked();
    expect(await newGame.color('black')).toBeChecked();
  });

  test('should keep what is chosen in the address', async () => {
    signIn.gamesAt(Paths.games);
    await newGame.forOnePlayer();
    await newGame.atLevel('5');

    await newGame.playing('black');

    expect(signIn.address()).toBe(`${Paths.games}?games-players=1&games-level=5&games-color=black`);
  });

  test('should leave what nobody changed out of the address', async () => {
    signIn.gamesAt(`${onePlayer}&games-level=5`);

    await newGame.atLevel('3');

    expect(signIn.address()).toBe(onePlayer);
  });
});

describe('starting a game against the computer', () => {
  test('should say a signed-out player needs to sign in', async () => {
    signIn.gamesAt(onePlayer);

    expect(await newGame.says('Lichess’s computer needs you signed in.')).toBeVisible();
  });

  test('should open the sign-in for a signed-out player', async () => {
    signIn.gamesAt(onePlayer);

    await newGame.signsInToPlay();

    expect(signIn.dialog()).toBeVisible();
  });

  test('should say where the game is kept once the player is signed in', async () => {
    await signedIn();

    expect(await newGame.says('The game is kept in this browser and on Lichess.')).toBeVisible();
  });

  test('should ask Lichess for the level and color chosen', async () => {
    const asked = newGame.lichessStarts('Xe0KZgVJ');
    await signedIn();
    await newGame.atLevel('5');
    await newGame.playing('black');

    await newGame.starts();

    await waitFor(() => expect(asked).toEqual([
      {level: '5', color: 'black', 'clock.limit': '900', 'clock.increment': '0'}
    ]));
  });

  test('should keep the player on the side Lichess was asked for when either will do', async () => {
    const asked = newGame.lichessStarts('Xe0KZgVJ');
    const {browser} = await signedIn();

    await newGame.starts();

    await waitFor(() => expect(keptIn(browser)).toHaveLength(1));
    expect(asked).toHaveLength(1);
    expect(keptIn(browser)).toEqual(asked.map(({color}) => expect.objectContaining({side: color})));
  });

  test('should ask Lichess for the side the browser draws when either will do', async () => {
    const asked = newGame.lichessStarts('Xe0KZgVJ');
    const {browser, closes} = await signIn.succeeds(true);
    closes();
    const {draws, drawing} = signIn.drawsBlack();
    signIn.gamesAt(onePlayer, drawing, browser);

    await newGame.starts();

    await waitFor(() => expect(asked).toEqual([expect.objectContaining({color: 'black'})]));
    expect(draws).toEqual(['black']);
  });

  test('should ask Lichess once, however often the player presses before it answers', async () => {
    const {asked, starts} = newGame.lichessHoldsItsAnswer();
    await signedIn();
    await newGame.starts();
    await waitFor(() => expect(asked).toHaveLength(1));

    await newGame.starts();

    starts('Xe0KZgVJ');
    await waitFor(() => expect(signIn.address()).toContain('games-board=Xe0KZgVJ'));
    expect(asked).toHaveLength(1);
  });

  test('should open the board Lichess starts after the player chose another game while it was asked', async () => {
    const {asked, starts} = newGame.lichessHoldsItsAnswer();
    await signedIn();
    await newGame.starts();
    await waitFor(() => expect(asked).toHaveLength(1));
    await newGame.forTwoPlayers();

    starts('Xe0KZgVJ');

    await waitFor(() => expect(signIn.address()).toContain('games-board=Xe0KZgVJ'));
  });

  test('should say Lichess is being asked until it answers', async () => {
    newGame.lichessHoldsItsAnswer();
    await signedIn();

    await newGame.starts();

    expect(await newGame.says('Asking Lichess for a game.')).toBeVisible();
  });

  test('should mark the button unavailable, with the focus still on it, until Lichess answers', async () => {
    newGame.lichessHoldsItsAnswer();
    await signedIn();

    await newGame.starts();

    await waitFor(async () => expect(await newGame.startButton()).toHaveAttribute('aria-disabled', 'true'));
    expect(await newGame.startButton()).toHaveFocus();
    expect(await newGame.startButton()).not.toBeDisabled();
  });

  test('should offer the button again when Lichess does not start the game', async () => {
    newGame.lichessAnswers(429);
    await signedIn();

    await newGame.starts();

    await newGame.says('Lichess is busy. Try again in a minute.');
    expect(await newGame.startButton()).toHaveAttribute('aria-disabled', 'false');
  });

  test('should offer another game when the player comes back from the one that opened', async () => {
    newGame.lichessStarts('Xe0KZgVJ');
    await signedIn();
    await newGame.starts();
    await waitFor(() => expect(signIn.address()).toContain('games-board=Xe0KZgVJ'));

    await gameMenu.follow('Back to the dashboard');
    await newGame.forOnePlayer();

    expect(await newGame.says('The game is kept in this browser and on Lichess.')).toBeVisible();
    expect(await newGame.startButton()).toHaveAttribute('aria-disabled', 'false');
  });

  test('should go to the game’s own address', async () => {
    newGame.lichessStarts('Xe0KZgVJ');
    await signedIn();

    await newGame.starts();

    await waitFor(() => expect(signIn.address()).toBe(`${Paths.games}?games-board=Xe0KZgVJ#chess-game`));
  });

  test('should open the game on the board', async () => {
    newGame.lichessStarts('Xe0KZgVJ');
    await signedIn();

    await newGame.starts();

    expect(await chessBoard.nameOf('e2')).toBe('e2, white pawn');
  });

  test('should keep the game as the player’s own, with its level and its color', async () => {
    newGame.lichessStarts('Xe0KZgVJ');
    const {browser} = await signedIn();
    await newGame.atLevel('5');
    await newGame.playing('black');

    await newGame.starts();

    await waitFor(() => expect(keptIn(browser)).toEqual([expect.objectContaining(
      {
        type: 'online', opponent: {type: 'computer', level: 5}, side: 'black',
        id: 'Xe0KZgVJ', owner: 'Ryan_D', moves: []
      }
    )]));
  });

  test('should not keep the game for everyone when the player signs out while Lichess is answering', async () => {
    const {asked, starts} = newGame.lichessHoldsItsAnswer();
    const {browser} = await signedIn();
    await newGame.starts();
    await waitFor(() => expect(asked).toHaveLength(1));
    signIn.signsOutInAnotherTab({browser});
    await newGame.signInToPlay();

    starts('Xe0KZgVJ');

    await waitFor(() => expect(signIn.address()).toContain('games-board=Xe0KZgVJ'));
    expect(keptIn(browser)).toEqual([]);
  });

  test('should keep the game, and leave the player where they are, when they go elsewhere before Lichess answers',
    async () => {
      const {asked, starts} = newGame.lichessHoldsItsAnswer();
      const {browser} = await signedIn();
      await newGame.starts();
      await waitFor(() => expect(asked).toHaveLength(1));
      await signIn.goesTo('Home');

      starts('Xe0KZgVJ');

      await waitFor(() => expect(keptIn(browser)).toHaveLength(1));
      expect(signIn.address()).toBe(`${Paths.home}?games-players=1`);
    });

  test('should say Lichess is busy', async () => {
    newGame.lichessAnswers(429);
    await signedIn();

    await newGame.starts();

    expect(await newGame.says('Lichess is busy. Try again in a minute.')).toBeVisible();
  });

  test('should say Lichess is busy, without asking it again, when the player tries again at once', async () => {
    const asked = newGame.lichessAnswers(429);
    await signedIn();
    await newGame.starts();
    await newGame.says('Lichess is busy. Try again in a minute.');

    await newGame.starts();

    expect(await newGame.says('Lichess is busy. Try again in a minute.')).toBeVisible();
    expect(asked).toHaveLength(1);
  });

  test('should say no game opened when Lichess does not answer', async () => {
    newGame.lichessIsOutOfReach();
    await signedIn();

    await newGame.starts();

    expect(await newGame.says('Lichess did not answer, so no game opened here. Try again in a minute.')).toBeVisible();
  });

  test('should sign the player out, and say so, when Lichess no longer takes their sign-in', async () => {
    newGame.lichessAnswers(401);
    await signedIn();

    await newGame.starts();

    expect(await banners.says('Your Lichess sign-in has ended. Sign in again.')).toBeVisible();
    expect(await newGame.signInToPlay()).toHaveFocus();
  });

  test('should still be signed out on the next visit after Lichess ended the sign-in', async () => {
    newGame.lichessAnswers(401);
    const {closes, visitsInNewTab} = await signIn.succeeds(true);
    await newGame.forOnePlayer();
    await newGame.starts();
    await newGame.signInToPlay();
    closes();

    visitsInNewTab(Paths.games);

    expect(await signIn.opener()).toBeVisible();
  });

  test('should keep the sign-in another tab makes while Lichess is answering', async () => {
    const {asked, refuses} = newGame.lichessHoldsItsAnswer();
    const visit = await signIn.succeeds(true);
    await newGame.forOnePlayer();
    await newGame.starts();
    await waitFor(() => expect(asked).toHaveLength(1));
    signIn.keptByAnotherTab(visit, 'Sam', 'lio_another');

    refuses();

    expect(await newGame.says('Lichess could not start the game. Try again in a minute.')).toBeVisible();
    expect(await signIn.player('Sam')).toBeVisible();
  });
});
