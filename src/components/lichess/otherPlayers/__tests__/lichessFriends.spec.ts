import {http, HttpResponse} from 'msw';
import {server} from '@__test_support/server';
import {lichessStreams} from '../../__test_support/lichessStreams';
import {silentLichess} from '../../__test_support/silentLichess';
import {lichessFollows} from '../lichessFollows';
import {FriendList, lichessFriends} from '../lichessFriends';
import {lichessPresences} from '../lichessPresences';
import {steppedLichess, SteppedRequest} from '../../__test_support/steppedLichess';

const lichess = 'https://lichess.test';
const following = `${lichess}/api/rel/following`;
const status = `${lichess}/api/users/status`;
const games = `${lichess}/api/games/user/Ryan_D`;

const asked = (leaving = new AbortController(), request = steppedLichess().request) =>
  ({...request, token: 'lio_madeUp', leaving: leaving.signal});

const withIris = {name: 'Ryan_D', friend: 'iris_mori'};

const lined = (lines: readonly unknown[]): string => lines.map(line => `${JSON.stringify(line)}\n`).join('');

const answersAt = (address: string, body: string): void => server.use(http.get(address, () => new HttpResponse(body)));

const refusesAt = (address: string, status: number): void =>
  server.use(http.get(address, () => new HttpResponse(null, {status})));

const someone = (username: string, rapid?: {games: number; rating: number}) =>
  ({id: username.toLowerCase(), username, perfs: {blitz: {games: 3, rating: 1400}, rapid}});

const listed = (request?: SteppedRequest): Promise<FriendList | null> =>
  lichessFriends.list(asked(undefined, request)).orNull();

const listComing = async () => {
  const streams = lichessStreams.openedAt(following);
  const {request, passes, waitStarts} = steppedLichess();
  const list = listed(request);
  const stream = await streams.opens(1);
  const names = async (name: string): Promise<void> => {
    await passes(1);
    stream.sends(someone(name));
    await waitStarts(10_000);
  };
  return {list, passes, names, stream};
};

const listFailure = async (request?: SteppedRequest): Promise<string> =>
  (await lichessFriends.list(asked(undefined, request)).value).either(() => 'listed', why => why);

const lastPlayed = async (): Promise<number | string> =>
  (await lichessFriends.lastPlayedWith({...asked(), ...withIris}).value)
    .either(at => at.map((time): number | string => time).orElse('never'), why => why);

describe('the players someone follows on Lichess', () => {
  test('should all come when a long list takes longer than one answer may', async () => {
    const {list, passes, names, stream} = await listComing();

    for (const name of ['ana', 'bjorn', 'chidi', 'dara']) {
      await names(name);
      await passes(6000);
    }
    stream.closes();

    expect(await list).toEqual({
      friends: [{name: 'ana'}, {name: 'bjorn'}, {name: 'chidi'}, {name: 'dara'}], isWhole: true
    });
  });

  test('should be given up on after ten seconds without an answer', async () => {
    const silence = silentLichess.at(following);

    const why = listFailure(silence.request);

    expect(await silence.secondsUntilLetGo()).toBe(10);
    expect(await why).toBe('silent');
  });

  test('should come in Lichess’s order, with their rapid ratings', async () => {
    answersAt(following, lined([
      someone('marco_egret', {games: 12, rating: 1611}), someone('Iris_Mori', {games: 4, rating: 1498})
    ]));

    expect(await listed()).toEqual({
      friends: [{name: 'marco_egret', rapid: 1611}, {name: 'Iris_Mori', rapid: 1498}], isWhole: true
    });
  });

  test('should have no rapid rating without a rapid game', async () => {
    answersAt(following, lined([someone('vera_petrov', {games: 0, rating: 1500}), someone('quinn_young')]));

    expect(await listed()).toEqual({friends: [{name: 'vera_petrov'}, {name: 'quinn_young'}], isWhole: true});
  });

  test('should leave out a line it cannot read, and list the rest', async () => {
    answersAt(following, `{"username":\n${lined([{id: 'nameless'}, someone('quinn_young')])}`);

    expect(await listed()).toEqual({friends: [{name: 'quinn_young'}], isWhole: true});
  });

  test('should be nobody when Lichess sends no one', async () => {
    answersAt(following, '');

    expect(await listed()).toEqual({friends: [], isWhole: true});
  });

  test('should not be the whole list when the line drops partway', async () => {
    const {list, names, stream} = await listComing();
    await names('ana');

    stream.breaks();

    expect(await list).toEqual({friends: [{name: 'ana'}], isWhole: false});
  });

  test('should not be the whole list when Lichess goes silent partway', async () => {
    const {list, passes, names} = await listComing();
    await names('ana');

    await passes(10_000);

    expect(await list).toEqual({friends: [{name: 'ana'}], isWhole: false});
  });

  test('should tell a permission never given from a sign-in that has ended', async () => {
    refusesAt(following, 403);
    const withoutPermission = await listFailure();
    refusesAt(following, 401);

    expect([withoutPermission, await listFailure()]).toEqual(['notPermitted', 'signInEnded']);
  });

  test('should say Lichess is busy', async () => {
    refusesAt(following, 429);

    expect(await listFailure()).toBe('busy');
  });
});

describe('which players are around', () => {
  const around = async (
    names: readonly string[], request?: SteppedRequest
  ): Promise<readonly (readonly [string, string])[] | string> =>
    (await lichessPresences.see({...asked(undefined, request), names}).value).either(seen => [...seen], why => why);

  test('should be matched to the names asked about, whatever their capitals or order', async () => {
    server.use(http.get(status, ({request}) =>
      HttpResponse.json(new URL(request.url).searchParams.get('ids') === 'iris_mori,marco_egret'
        ? [{id: 'marco_egret', name: 'marco_egret'}, {id: 'iris_mori', name: 'Iris_Mori', online: true}] : [])));

    expect(await around(['Iris_Mori', 'marco_egret'])).toEqual([['Iris_Mori', 'online'], ['marco_egret', 'offline']]);
  });

  test('should be playing for someone online and in a game', async () => {
    server.use(http.get(status, () => HttpResponse.json([{id: 'ana', name: 'ana', online: true, playing: true}])));

    expect(await around(['ana'])).toEqual([['ana', 'playing']]);
  });

  test('should leave out someone Lichess does not know', async () => {
    server.use(http.get(status, () => HttpResponse.json([{id: 'ana', name: 'ana'}])));

    expect(await around(['ana', 'nobody'])).toEqual([['ana', 'offline']]);
  });

  test('should say Lichess did not answer when it refuses, since no sign-in was sent to end', async () => {
    refusesAt(status, 401);

    expect(await around(['ana'])).toBe('silent');
  });

  test('should say Lichess is busy', async () => {
    refusesAt(status, 429);

    expect(await around(['ana'])).toBe('busy');
  });

  test('should be given up on after ten seconds without an answer', async () => {
    const silence = silentLichess.at(status);

    const why = around(['ana'], silence.request);

    expect(await silence.secondsUntilLetGo()).toBe(10);
    expect(await why).toBe('silent');
  });

  test('should not hold up a move once the player leaves', async () => {
    const silence = silentLichess.at(status);
    const leaving = new AbortController();

    lichessPresences.see({...asked(leaving, silence.request), names: ['ana']});
    const moves = await silence.asksToMove();

    leaving.abort();

    await vi.waitFor(() => expect(moves).toEqual(['played']));
  });
});

describe('when someone last played a player they follow', () => {
  test('should be when the newest game between them had its last move', async () => {
    server.use(http.get(games, ({request}) => {
      const {searchParams} = new URL(request.url);
      return new HttpResponse(searchParams.get('vs') === 'iris_mori' && searchParams.get('max') === '1'
        ? lined([{id: 'iet0Heir', createdAt: 1, lastMoveAt: 99}]) : '');
    }));

    expect(await lastPlayed()).toBe(99);
  });

  test('should be never when Lichess answers with no game', async () => {
    answersAt(games, '');

    expect(await lastPlayed()).toBe('never');
  });

  test('should not be never when Lichess is busy', async () => {
    refusesAt(games, 429);

    expect(await lastPlayed()).toBe('busy');
  });

  test('should not be never when the game cannot be read', async () => {
    answersAt(games, lined([{id: 'iet0Heir'}]));

    expect(await lastPlayed()).toBe('unreadable');
  });

  test('should not hold up a move once the player leaves', async () => {
    const silence = silentLichess.at(games);
    const leaving = new AbortController();

    lichessFriends.lastPlayedWith({...asked(leaving, silence.request), ...withIris});
    const moves = await silence.asksToMove();

    leaving.abort();

    await vi.waitFor(() => expect(moves).toEqual(['played']));
  });
});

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
