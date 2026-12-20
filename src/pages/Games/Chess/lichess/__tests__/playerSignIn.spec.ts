import {freshBrowser} from '@__test_support/freshBrowser';
import {playerSignIn} from '../playerSignIn';

const asked = {lichess: 'https://lichess.test', level: 3, color: 'white'} as const;

describe('starting a game with nobody signed in', () => {
  test('should say nobody is signed in, and not that a sign-in has ended', async () => {
    const signIn = playerSignIn(freshBrowser().tab());

    const started = await signIn.startsComputerGame(asked).value;

    expect(started.either(() => 'started', why => why)).toBe('signedOut');
  });
});
