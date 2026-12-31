import {http, HttpResponse} from 'msw';
import {server} from '@__test_support/server';
import {silentLichess} from '../../__test_support/silentLichess';
import {steppedLichess} from '../../__test_support/steppedLichess';
import {lichessFollows} from '../lichessFollows';
import {stubbedLichess} from '../__test_support/stubbedLichess';

const {origin: lichess, refusesAt} = stubbedLichess;

describe('following a player on Lichess', () => {
  const follows = `${lichess}/api/rel/follow/iris_moreau`;
  const theirPage = `${lichess}/api/user/iris_moreau`;

  const follow = async (request = steppedLichess().request): Promise<string> =>
    (await lichessFollows.send({...request, token: 'lio_madeUp', name: 'iris_moreau'}).value)
      .either(() => 'followed', why => why);

  const isRefused = (status: number): void =>
    server.use(http.post(follows, () => new HttpResponse(null, {status})));

  const saysOk = (): void => server.use(http.post(follows, () => HttpResponse.json({ok: true})));

  test('should be done once Lichess says they are followed', async () => {
    saysOk();
    server.use(http.get(theirPage, ({request}) =>
      HttpResponse.json({id: 'iris_moreau', following: request.headers.get('authorization') === 'Bearer lio_madeUp'})));

    expect(await follow()).toBe('followed');
  });

  test('should not be done when Lichess says ok and does not follow them', async () => {
    saysOk();
    server.use(http.get(theirPage, () => HttpResponse.json({id: 'iris_moreau', followable: false, following: false})));

    expect(await follow()).toBe('notAdded');
  });

  test('should not be known when Lichess says ok and no more', async () => {
    saysOk();
    refusesAt(theirPage, 429);

    expect(await follow()).toBe('silent');
  });

  test('should say the sign-in has ended', async () => {
    isRefused(401);

    expect(await follow()).toBe('signInEnded');
  });

  test('should say the player has not permitted it', async () => {
    isRefused(403);

    expect(await follow()).toBe('notPermitted');
  });

  test('should say Lichess did not answer', async () => {
    isRefused(500);

    expect(await follow()).toBe('silent');
  });

  test('should be given up on after ten seconds without an answer', async () => {
    const silence = silentLichess.at(follows);

    const why = follow(silence.request);

    expect(await silence.secondsUntilLetGo()).toBe(10);
    expect(await why).toBe('silent');
  });
});
