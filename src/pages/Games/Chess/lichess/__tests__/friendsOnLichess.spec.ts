import {delay, http, HttpResponse} from 'msw';
import {asyncSuccess} from '@ryandur/sand';
import {heldClock} from '@__test_support/heldClock';
import {server} from '@__test_support/server';
import {FriendsListed, friendsOnLichess} from '../friendsOnLichess';
import {minuteOfRest} from '../minuteOfRest';
import {requests} from '../requests';

const lichess = 'https://lichess.test';
const following = `${lichess}/api/rel/following`;
const status = `${lichess}/api/users/status`;
const games = `${lichess}/api/games/user/Ryan_D`;

const asked = (leaving = new AbortController()) =>
  ({lichessRequests: requests(minuteOfRest()), lichess, token: 'lio_madeUp', leaving: leaving.signal});

const withIris = {name: 'Ryan_D', friend: 'iris_mori'};

const lined = (lines: readonly unknown[]): string => lines.map(line => `${JSON.stringify(line)}\n`).join('');

const answersAt = (address: string, body: string): void => server.use(http.get(address, () => new HttpResponse(body)));

const refusesAt = (address: string, status: number): void =>
  server.use(http.get(address, () => new HttpResponse(null, {status})));

const someone = (username: string, rapid?: {games: number; rating: number}) =>
  ({id: username.toLowerCase(), username, perfs: {blitz: {games: 3, rating: 1400}, rapid}});

const listed = (): Promise<FriendsListed | null> => friendsOnLichess.list(asked()).orNull();

const whyNotListed = async (): Promise<string> =>
  (await friendsOnLichess.list(asked()).value).either(() => 'listed', why => why);

const lastPlayed = async (): Promise<number | string> =>
  (await friendsOnLichess.lastPlayedWith({...asked(), ...withIris}).value)
    .either(at => at.map((time): number | string => time).orElse('never'), why => why);

type Ending = (stream: ReadableStreamDefaultController) => void;

const wholly: Ending = stream => stream.close();
const dropped: Ending = stream => stream.error(new Error('the line went dead'));
const silent: Ending = () => undefined;

const sendsSlowly = (lines: readonly string[], millisecondsBetween: number, ends: Ending): void => {
  const encoder = new TextEncoder();
  server.use(http.get(following, ({request}) => new HttpResponse(new ReadableStream({
    start: stream => {
      // a browser ends the answer it is reading when the request is aborted, and the stand-in does not
      request.signal.addEventListener('abort', () => dropped(stream));
      lines.forEach((line, at) => {
        setTimeout(() => stream.enqueue(encoder.encode(line)), at * millisecondsBetween);
      });
      setTimeout(() => ends(stream), lines.length * millisecondsBetween);
    }
  }))));
};

describe('the players someone follows on Lichess', () => {
  afterEach(() => {
    vi.useRealTimers();
  });

  test('should all come when a long list takes longer than one answer may', async () => {
    heldClock.hold();
    sendsSlowly(['ana', 'bjorn', 'chidi', 'dara'].map(name => lined([someone(name)])), 6000, wholly);
    const list = listed();

    await heldClock.moves(24_000);

    expect(await list).toEqual({
      friends: [{name: 'ana'}, {name: 'bjorn'}, {name: 'chidi'}, {name: 'dara'}], isWhole: true
    });
  });

  test('should be given up on when Lichess goes silent', async () => {
    heldClock.hold();
    server.use(http.get(following, async () => {
      await delay('infinite');
      return new HttpResponse('');
    }));
    const why = whyNotListed();

    await heldClock.moves(10_000);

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
    heldClock.hold();
    sendsSlowly([lined([someone('ana')])], 1000, dropped);
    const list = listed();

    await heldClock.moves(1000);

    expect(await list).toEqual({friends: [{name: 'ana'}], isWhole: false});
  });

  test('should not be the whole list when Lichess goes silent partway', async () => {
    heldClock.hold();
    sendsSlowly([lined([someone('ana')])], 1000, silent);
    const list = listed();

    await heldClock.moves(11_000);

    expect(await list).toEqual({friends: [{name: 'ana'}], isWhole: false});
  });

  test('should tell a permission never given from a sign-in that has ended', async () => {
    refusesAt(following, 403);
    const withoutPermission = await whyNotListed();
    refusesAt(following, 401);

    expect([withoutPermission, await whyNotListed()]).toEqual(['notPermitted', 'signInEnded']);
  });

  test('should say Lichess is busy', async () => {
    refusesAt(following, 429);

    expect(await whyNotListed()).toBe('busy');
  });
});

describe('which players are around', () => {
  const around = async (...names: readonly string[]): Promise<readonly (readonly [string, string])[] | string> =>
    (await friendsOnLichess.see({...asked(), names}).value).either(seen => [...seen], why => why);

  test('should be matched to the names asked about, whatever their capitals or order', async () => {
    server.use(http.get(status, ({request}) =>
      HttpResponse.json(new URL(request.url).searchParams.get('ids') === 'iris_mori,marco_egret'
        ? [{id: 'marco_egret', name: 'marco_egret'}, {id: 'iris_mori', name: 'Iris_Mori', online: true}] : [])));

    expect(await around('Iris_Mori', 'marco_egret')).toEqual([['Iris_Mori', 'online'], ['marco_egret', 'offline']]);
  });

  test('should be playing for someone online and in a game', async () => {
    server.use(http.get(status, () => HttpResponse.json([{id: 'ana', name: 'ana', online: true, playing: true}])));

    expect(await around('ana')).toEqual([['ana', 'playing']]);
  });

  test('should leave out someone Lichess does not know', async () => {
    server.use(http.get(status, () => HttpResponse.json([{id: 'ana', name: 'ana'}])));

    expect(await around('ana', 'nobody')).toEqual([['ana', 'offline']]);
  });

  test('should say Lichess is busy', async () => {
    refusesAt(status, 429);

    expect(await around('ana')).toBe('busy');
  });

  test('should be given up on when Lichess goes silent', async () => {
    heldClock.hold();
    onTestFinished(() => {
      vi.useRealTimers();
    });
    server.use(http.get(status, async () => {
      await delay('infinite');
      return HttpResponse.json([]);
    }));
    const why = around('ana');

    await heldClock.moves(10_000);

    expect(await why).toBe('silent');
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

  test('should let the next request through once the player leaves', async () => {
    server.use(http.get(games, async () => {
      await delay('infinite');
      return new HttpResponse('');
    }));
    const leaving = new AbortController();
    const {lichessRequests, ...rest} = asked(leaving);
    friendsOnLichess.lastPlayedWith({lichessRequests, ...rest, ...withIris});
    const move = lichessRequests.ask(() => asyncSuccess('played'));

    leaving.abort();

    expect(await move.orNull()).toBe('played');
  });
});

describe('following a player on Lichess', () => {
  const follows = `${lichess}/api/rel/follow/iris_moreau`;
  const theirPage = `${lichess}/api/user/iris_moreau`;

  const follow = async (): Promise<string> => {
    const {lichessRequests, token} = asked();
    return (await friendsOnLichess.follow({lichessRequests, lichess, token, name: 'iris_moreau'}).value)
      .either(() => 'followed', why => why);
  };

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

  const isLimited = (error: string): void =>
    server.use(http.post(follows, () => HttpResponse.json({error}, {status: 429})));

  // rateLimitedMsg, modules/web/src/main/ResponseBuilder.scala:26, for limit.follow, app/controllers/Relation.scala:45
  test('should say Lichess has had too many follows from the player lately', async () => {
    isLimited('Too many requests. Try again later.');

    expect(await follow()).toBe('tooManyLately');
  });

  // MsgPreset.maxFollow, modules/msg/src/main/MsgPreset.scala:15, sent at app/controllers/Relation.scala:53-57
  test('should say the player follows as many players as Lichess allows', async () => {
    isLimited('Follow limit reached!');

    expect(await follow()).toBe('listFull');
  });

  test('should leave the other requests to Lichess free when it limits follows', async () => {
    const {lichessRequests, token} = asked();
    isLimited('Follow limit reached!');

    await friendsOnLichess.follow({lichessRequests, lichess, token, name: 'iris_moreau'}).value;

    expect(lichessRequests.isResting()).toBe(false);
  });

  test('should rest a minute, and say Lichess is busy, when it refuses for any other reason', async () => {
    const {lichessRequests, token} = asked();
    isRefused(429);

    const why = await friendsOnLichess.follow({lichessRequests, lichess, token, name: 'iris_moreau'}).value;

    expect({why: why.either(() => 'followed', reason => reason), resting: lichessRequests.isResting()})
      .toEqual({why: 'busy', resting: true});
  });

  test('should say Lichess did not answer', async () => {
    isRefused(500);

    expect(await follow()).toBe('silent');
  });
});
