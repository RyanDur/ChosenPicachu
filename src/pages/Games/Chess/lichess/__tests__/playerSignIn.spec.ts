import {freshBrowser} from '@__test_support/freshBrowser';
import {playerSignIn} from '../playerSignIn';

const lichess = 'https://lichess.test';

const asked = {lichess, level: 3, color: 'white'} as const;

const made = {lichess, id: 'Xe0KZgVJ', move: {from: 'e2', to: 'e4'}} as const;

describe('starting a game with nobody signed in', () => {
  test('should say nobody is signed in, and not that a sign-in has ended', async () => {
    const signIn = playerSignIn(freshBrowser().tab());

    const started = await signIn.startsComputerGame(asked).value;

    expect(started.either(() => 'started', why => why)).toBe('signedOut');
  });
});

describe('playing a move with nobody signed in', () => {
  test('should say nobody is signed in, and not that a sign-in has ended', async () => {
    const signIn = playerSignIn(freshBrowser().tab());

    const played = await signIn.playsMove(made).value;

    expect(played.either(() => 'played', why => why)).toBe('signedOut');
  });
});
