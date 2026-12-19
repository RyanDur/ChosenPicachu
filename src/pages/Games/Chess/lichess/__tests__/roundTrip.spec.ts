import {maybe} from '@ryandur/sand';
import {refusingStorage} from '@__test_support/refusingStorage';
import {proofKey} from '../proofKey';
import {roundTrip} from '../roundTrip';

const trip = {
  lichess: 'https://lichess.test',
  returnTo: 'https://site.test/games/',
  from: '/games/?games-board=kept#chess-game',
  keep: true
};

const keepsNothing = Object.defineProperties({
  sessionStorage: window.sessionStorage, crypto: window.crypto
}, Object.getOwnPropertyDescriptors(refusingStorage.browser));

const left = async (): Promise<URLSearchParams> =>
  new URL(await roundTrip.leavingFrom(window, trip).orElse('https://never.left')).searchParams;

const asked = (sent: URLSearchParams, name: string): string => maybe(sent.get(name)).orElse('');

describe('the round trip to Lichess', () => {
  beforeEach(() => window.sessionStorage.clear());

  test('should ask Lichess for a code, and only to play games', async () => {
    const address = new URL(await roundTrip.leavingFrom(window, trip).orElse('https://never.left'));

    expect(`${address.origin}${address.pathname}`).toBe('https://lichess.test/oauth');
    expect(Object.fromEntries(address.searchParams)).toMatchObject({
      response_type: 'code',
      client_id: 'ryandur.github.io/ChosenPicachu',
      redirect_uri: 'https://site.test/games/',
      code_challenge_method: 'S256',
      scope: 'board:play'
    });
  });

  test('should come back with the code and what the player left with', async () => {
    const sent = await left();

    const back = roundTrip.backTo(window, `?code=given&state=${asked(sent, 'state')}`);

    expect(back.orNull()).toEqual({
      type: 'approved', code: 'given', secret: expect.any(String), from: trip.from, keep: true
    });
  });

  test('should come back with the secret the challenge was made from', async () => {
    const sent = await left();

    const secret = roundTrip.backTo(window, `?code=given&state=${asked(sent, 'state')}`)
      .map(back => back.type === 'approved' ? back.secret : '').orElse('');

    expect(await proofKey.challengeFor(window.crypto, secret).orNull()).toBe(asked(sent, 'code_challenge'));
  });

  test('should never put the secret in the address', async () => {
    const sent = await left();

    const secret = roundTrip.backTo(window, `?code=given&state=${asked(sent, 'state')}`)
      .map(back => back.type === 'approved' ? back.secret : '').orElse('');

    expect([...sent.values()]).not.toContain(secret);
  });

  test('should say the player declined', async () => {
    const sent = await left();

    const back = roundTrip.backTo(window, `?error=access_denied&state=${asked(sent, 'state')}`);

    expect(back.orNull()).toEqual({type: 'declined', from: trip.from});
  });

  test('should refuse any other error', async () => {
    const sent = await left();

    const back = roundTrip.backTo(window, `?error=server_error&state=${asked(sent, 'state')}`);

    expect(back.orNull()).toEqual({type: 'refused', from: trip.from});
  });

  test('should refuse a code that comes with another state', async () => {
    await left();

    expect(roundTrip.backTo(window, '?code=given&state=another').orNull()).toEqual({type: 'refused', from: trip.from});
  });

  test('should refuse to hear that the player declined with another state', async () => {
    await left();

    expect(roundTrip.backTo(window, '?error=access_denied&state=another').orNull())
      .toEqual({type: 'refused', from: trip.from});
  });

  test('should refuse a code nobody left for', () => {
    expect(roundTrip.backTo(window, '?code=given&state=any').orNull()).toEqual({type: 'refused'});
  });

  test('should be over once the player is back', async () => {
    const sent = await left();
    const answer = `?code=given&state=${asked(sent, 'state')}`;
    roundTrip.backTo(window, answer);

    expect(roundTrip.backTo(window, answer).orNull()).toEqual({type: 'refused'});
  });

  test('should still be going when the address holds no answer', async () => {
    const sent = await left();
    const noAnswer = roundTrip.backTo(window, '?games-board=kept');

    const back = roundTrip.backTo(window, `?code=given&state=${asked(sent, 'state')}`);

    expect(noAnswer.orNull()).toBeNull();
    expect(back.map(({type}) => type).orNull()).toBe('approved');
  });

  test('should not start when the browser keeps nothing', async () => {
    const leaving = await roundTrip.leavingFrom(keepsNothing, trip).value;

    expect(leaving.either(() => 'left', why => why)).toBe('blocked');
  });

  test('should refuse an answer when the browser keeps nothing', () => {
    expect(roundTrip.backTo(refusingStorage.browser, '?code=given&state=any').orNull()).toEqual({type: 'refused'});
  });
});
