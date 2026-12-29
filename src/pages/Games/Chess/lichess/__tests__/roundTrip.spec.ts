import {maybe, nothing, some} from '@ryandur/sand';
import type {Page} from '@page/pageWindow';
import {freshBrowser} from '@__test_support/freshBrowser';
import {storageRefused} from '@__test_support/storageRefused';
import {proofKey} from '../proofKey';
import {roundTrip} from '../roundTrip';

const trip = {
  lichess: 'https://lichess.test',
  returnTo: 'https://site.test/games/',
  from: '/games/?games-board=kept#chess-game',
  keep: true,
  player: nothing()
};

const keepsNothing = storageRefused.altogether(freshBrowser().tab());

const left = async (page: Page): Promise<URLSearchParams> =>
  new URL(await roundTrip.leavingFrom(page, trip).orElse('https://never.left')).searchParams;

const asked = (sent: URLSearchParams, name: string): string => maybe(sent.get(name)).orElse('');

describe('the round trip to Lichess', () => {
  test('should ask Lichess for a code, to play games, read who the player follows, and follow players', async () => {
    const page = freshBrowser().tab();
    const address = new URL(await roundTrip.leavingFrom(page, trip).orElse('https://never.left'));

    expect(`${address.origin}${address.pathname}`).toBe('https://lichess.test/oauth');
    expect(Object.fromEntries(address.searchParams)).toMatchObject({
      response_type: 'code',
      client_id: 'ryandur.github.io/ChosenPicachu',
      redirect_uri: 'https://site.test/games/',
      code_challenge_method: 'S256',
      scope: 'board:play follow:read follow:write'
    });
  });

  test('should come back with the code and what the player left with', async () => {
    const page = freshBrowser().tab();
    const sent = await left(page);

    const back = roundTrip.backTo(page, `?code=given&state=${asked(sent, 'state')}`);

    expect(back.orNull()).toEqual({
      type: 'approved', wasSignedIn: false, code: 'given', secret: expect.any(String), from: trip.from, keep: true,
      permissions: ['board:play', 'follow:read', 'follow:write']
    });
  });

  test('should remember that the player was signed in when they left', async () => {
    const page = freshBrowser().tab();
    await roundTrip.leavingFrom(page, {...trip, player: some('Ryan_D')}).value;

    const back = roundTrip.backTo(page, '?error=access_denied&state=made-up');

    expect(back.map(({wasSignedIn}) => wasSignedIn).orNull()).toBe(true);
  });

  test('should come back with only the games when the player left before more was asked', () => {
    const page = freshBrowser().tab();
    page.sessionStorage.setItem('lichess-round-trip',
      JSON.stringify({secret: 'made up', state: 'the same', from: trip.from, keep: true}));

    const back = roundTrip.backTo(page, '?code=given&state=the same');

    expect(back.orNull()).toMatchObject({type: 'approved', permissions: ['board:play']});
  });

  test('should come back with the secret the challenge was made from', async () => {
    const page = freshBrowser().tab();
    const sent = await left(page);

    const secret = roundTrip.backTo(page, `?code=given&state=${asked(sent, 'state')}`)
      .map(back => back.type === 'approved' ? back.secret : '').orElse('');

    expect(await proofKey.challengeFor(page.crypto, secret).orNull()).toBe(asked(sent, 'code_challenge'));
  });

  test('should never put the secret in the address', async () => {
    const page = freshBrowser().tab();
    const sent = await left(page);

    const secret = roundTrip.backTo(page, `?code=given&state=${asked(sent, 'state')}`)
      .map(back => back.type === 'approved' ? back.secret : '').orElse('');

    expect([...sent.values()]).not.toContain(secret);
  });

  test('should say the player declined', async () => {
    const page = freshBrowser().tab();
    const sent = await left(page);

    const back = roundTrip.backTo(page, `?error=access_denied&state=${asked(sent, 'state')}`);

    expect(back.orNull()).toEqual({type: 'declined', wasSignedIn: false, from: trip.from});
  });

  test('should refuse any other error', async () => {
    const page = freshBrowser().tab();
    const sent = await left(page);

    const back = roundTrip.backTo(page, `?error=server_error&state=${asked(sent, 'state')}`);

    expect(back.orNull()).toEqual({type: 'refused', wasSignedIn: false, from: trip.from});
  });

  test('should refuse a code that comes with another state', async () => {
    const page = freshBrowser().tab();
    await left(page);

    expect(roundTrip.backTo(page, '?code=given&state=another').orNull()).toEqual({type: 'refused', wasSignedIn: false, from: trip.from});
  });

  test('should refuse to hear that the player declined with another state', async () => {
    const page = freshBrowser().tab();
    await left(page);

    expect(roundTrip.backTo(page, '?error=access_denied&state=another').orNull())
      .toEqual({type: 'refused', wasSignedIn: false, from: trip.from});
  });

  test('should refuse a code nobody left for', () => {
    const page = freshBrowser().tab();
    expect(roundTrip.backTo(page, '?code=given&state=any').orNull()).toEqual({type: 'refused', wasSignedIn: false});
  });

  test('should be over once the player is back', async () => {
    const page = freshBrowser().tab();
    const sent = await left(page);
    const answer = `?code=given&state=${asked(sent, 'state')}`;
    roundTrip.backTo(page, answer);

    expect(roundTrip.backTo(page, answer).orNull()).toEqual({type: 'refused', wasSignedIn: false});
  });

  test('should still be going when the address holds no answer', async () => {
    const page = freshBrowser().tab();
    const sent = await left(page);
    const noAnswer = roundTrip.backTo(page, '?games-board=kept');

    const back = roundTrip.backTo(page, `?code=given&state=${asked(sent, 'state')}`);

    expect(noAnswer.orNull()).toBeNull();
    expect(back.map(({type}) => type).orNull()).toBe('approved');
  });

  test('should not start when the browser keeps nothing', async () => {
    const leaving = await roundTrip.leavingFrom(keepsNothing, trip).value;

    expect(leaving.either(() => 'left', why => why)).toBe('blocked');
  });

  test('should refuse an answer when the browser keeps nothing', () => {
    expect(roundTrip.backTo(keepsNothing, '?code=given&state=any').orNull()).toEqual({type: 'refused', wasSignedIn: false});
  });
});
