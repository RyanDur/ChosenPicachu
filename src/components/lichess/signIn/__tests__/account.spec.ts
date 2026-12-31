import {delay, http, HttpResponse} from 'msw';
import {timeLengths} from '@components/dates';
import {server} from '@__test_support/server';
import {silentLichess} from '../../__test_support/silentLichess';
import {steppedLichess} from '../../__test_support/steppedLichess';
import {account} from '../account';

const {secondsInHour} = timeLengths;

const lichess = 'https://lichess.test';
const noon = Date.UTC(2026, 11, 19, 12);

const approval = () => ({...steppedLichess().request, code: 'given', secret: 'kept-here', returnTo: 'https://site.test/games/',
  permissions: ['board:play', 'follow:read'], now: noon});

const tokenGiven = () =>
  http.post(`${lichess}/api/token`, () =>
    HttpResponse.json({token_type: 'Bearer', access_token: 'lio_madeUp', expires_in: secondsInHour}));

const nameGiven = () => http.get(`${lichess}/api/account`, () => HttpResponse.json({id: 'ryan_d', username: 'Ryan_D'}));

const revoked = (): string[] => {
  const told: string[] = [];
  server.use(http.delete(`${lichess}/api/token`, ({request}) => {
    told.push(String(request.headers.get('authorization')));
    return new HttpResponse(null, {status: 204});
  }));
  return told;
};

const outcome = async (): Promise<string> =>
  (await account.signIn(approval()).value).either(() => 'signed in', why => why);

describe('the player’s Lichess account', () => {
  test('should be signed in under the name Lichess gives, until Lichess says it ends', async () => {
    server.use(tokenGiven(), nameGiven());

    expect(await account.signIn(approval()).orNull())
      .toEqual({
        token: 'lio_madeUp',
        name: 'Ryan_D',
        ends: Date.UTC(2026, 11, 19, 13),
        permissions: ['board:play', 'follow:read'],
        isChildAccount: false
      });
  });

  test('should be known for a child’s when Lichess says it is', async () => {
    server.use(tokenGiven(), http.get(`${lichess}/api/account`, () =>
      HttpResponse.json({username: 'Ryan_D', kid: true})));

    expect(await account.signIn(approval()).map(({isChildAccount}) => isChildAccount).orNull()).toBe(true);
  });

  test('should be known not to be a child’s when Lichess leaves that out', async () => {
    server.use(tokenGiven(), nameGiven());

    expect(await account.signIn(approval()).map(({isChildAccount}) => isChildAccount).orNull()).toBe(false);
  });

  test('should be signed in all the same when whether it is a child’s cannot be read', async () => {
    server.use(tokenGiven(), http.get(`${lichess}/api/account`, () =>
      HttpResponse.json({username: 'Ryan_D', kid: 'perhaps'})));

    expect(await account.signIn(approval()).map(({name, isChildAccount}) => ({name, isChildAccount})).orNull())
      .toEqual({name: 'Ryan_D', isChildAccount: undefined});
  });

  test('should give Lichess the code with the secret it was asked for with', async () => {
    const sent: Record<string, string>[] = [];
    server.use(http.post(`${lichess}/api/token`, async ({request}) => {
      sent.push(Object.fromEntries(new URLSearchParams(await request.text())));
      return HttpResponse.json({token_type: 'Bearer', access_token: 'lio_madeUp', expires_in: secondsInHour});
    }), nameGiven());

    await account.signIn(approval()).value;

    expect(sent).toEqual([{
      grant_type: 'authorization_code',
      code: 'given',
      code_verifier: 'kept-here',
      redirect_uri: 'https://site.test/games/',
      client_id: 'ryandur.github.io/ChosenPicachu'
    }]);
  });

  test('should ask for the name with the token', async () => {
    const asked: (string | null)[] = [];
    server.use(tokenGiven(), http.get(`${lichess}/api/account`, ({request}) => {
      asked.push(request.headers.get('authorization'));
      return HttpResponse.json({username: 'Ryan_D'});
    }));

    await account.signIn(approval()).value;

    expect(asked).toEqual(['Bearer lio_madeUp']);
  });

  test('should say Lichess is busy when it asks for a wait', async () => {
    server.use(http.post(`${lichess}/api/token`, () => new HttpResponse(null, {status: 429})));

    expect(await outcome()).toBe('busy');
  });

  test('should say Lichess did not answer when it cannot be reached', async () => {
    server.use(http.post(`${lichess}/api/token`, () => HttpResponse.error()));

    expect(await outcome()).toBe('silent');
  });

  test('should say Lichess refused when it turns the code down', async () => {
    server.use(http.post(`${lichess}/api/token`, () => HttpResponse.json({error: 'invalid_grant'}, {status: 400})));

    expect(await outcome()).toBe('refused');
  });

  test('should say Lichess refused when its answer cannot be read', async () => {
    server.use(http.post(`${lichess}/api/token`, () => HttpResponse.json({token_type: 'Bearer'})));

    expect(await outcome()).toBe('refused');
  });

  test('should give the token back when the name cannot be had', async () => {
    const told = revoked();
    server.use(tokenGiven(), http.get(`${lichess}/api/account`, () => new HttpResponse(null, {status: 429})));

    expect(await outcome()).toBe('busy');
    await vi.waitFor(() => expect(told).toEqual(['Bearer lio_madeUp']));
  });

  test('should still say why when the token cannot be given back either', async () => {
    server.use(
      tokenGiven(),
      http.get(`${lichess}/api/account`, () => new HttpResponse(null, {status: 429})),
      http.delete(`${lichess}/api/token`, () => HttpResponse.error())
    );

    expect(await outcome()).toBe('busy');
  });

  test('should say why without waiting for the token to be taken back', async () => {
    server.use(
      tokenGiven(),
      http.get(`${lichess}/api/account`, () => new HttpResponse(null, {status: 429})),
      http.delete(`${lichess}/api/token`, async () => {
        await delay('infinite');
        return new HttpResponse(null);
      })
    );

    expect(await outcome()).toBe('busy');
  });

  test('should take this site’s access away when the player signs out', async () => {
    const told = revoked();

    await account.signOut(steppedLichess().request, ['lio_madeUp']).value;

    expect(told).toEqual(['Bearer lio_madeUp']);
  });

  test('should ask Lichess for one thing at a time', async () => {
    const told: string[] = [];
    server.use(http.delete(`${lichess}/api/token`, async ({request}) => {
      const token = String(request.headers.get('authorization'));
      told.push(`asked ${token}`);
      await delay(20);
      told.push(`answered ${token}`);
      return new HttpResponse(null, {status: 204});
    }));

    await account.signOut(steppedLichess().request, ['one', 'two']).value;

    expect(told).toEqual(['asked Bearer one', 'answered Bearer one', 'asked Bearer two', 'answered Bearer two']);
  });

  describe('when Lichess never answers', () => {
    test('should say after ten seconds that it cannot tell whether the account is a child’s', async () => {
      const silence = silentLichess.at(`${lichess}/api/account`);

      const answer = account.isChild({...silence.request, token: 'lio_madeUp'}).value;

      expect(await silence.secondsUntilLetGo()).toBe(10);
      expect((await answer).either(() => 'known', why => why)).toBe('silent');
    });

    const askedInVain = (): string[] => {
      const told: string[] = [];
      server.use(http.delete(`${lichess}/api/token`, async ({request}) => {
        told.push(String(request.headers.get('authorization')));
        await delay('infinite');
        return new HttpResponse(null);
      }));
      return told;
    };

    test('should still ask for the second access to be taken away when the player stays', async () => {
      const told = askedInVain();
      const {request, passes} = steppedLichess();
      account.signOut(request, ['one', 'two']);
      await vi.waitFor(() => expect(told).toEqual(['Bearer one']));

      await passes(10_000 - 1);

      expect(told).toEqual(['Bearer one']);
      await passes(1);
      await vi.waitFor(() => expect(told).toEqual(['Bearer one', 'Bearer two']));
    });

    test('should still ask for the second access to be taken away before the player leaves', async () => {
      const told = askedInVain();
      const {request, passes} = steppedLichess();
      account.signOutToLeave(request, ['one', 'two']);
      await vi.waitFor(() => expect(told).toEqual(['Bearer one']));

      await passes(2000 - 1);

      expect(told).toEqual(['Bearer one']);
      await passes(1);
      await vi.waitFor(() => expect(told).toEqual(['Bearer one', 'Bearer two']));
    });
  });
});
