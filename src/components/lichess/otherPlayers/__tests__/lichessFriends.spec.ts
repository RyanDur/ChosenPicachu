import {http, HttpResponse} from 'msw';
import {maybe} from '@ryandur/sand';
import {server} from '@__test_support/server';
import {lichessStreams} from '../../__test_support/lichessStreams';
import {silentLichess} from '../../__test_support/silentLichess';
import {FriendList, lichessFriends} from '../lichessFriends';
import {steppedLichess, SteppedRequest} from '../../__test_support/steppedLichess';
import {stubbedLichess} from '../__test_support/stubbedLichess';

const {origin: lichess, asked, refusesAt} = stubbedLichess;
const following = `${lichess}/api/rel/following`;
const games = `${lichess}/api/games/user/Ryan_D`;

const withIris = {name: 'Ryan_D', friend: 'iris_mori'};

const lined = (lines: readonly unknown[]): string => lines.map(line => `${JSON.stringify(line)}\n`).join('');

const answersAt = (address: string, body: string): void => server.use(http.get(address, () => new HttpResponse(body)));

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

describe('when someone last played a player they follow', () => {
  type GamesBetween = {readonly finished?: number; readonly going?: number; readonly aborted?: readonly number[]};

  // Lichess sends the newest first, as many as max says, and leaves out a game still going and an aborted one
  // unless ongoing=true (exportByUser in GameApiV2.scala, lichess-org/lila)
  const havePlayed = ({finished, going, aborted = []}: GamesBetween): void => {
    const always = maybe(finished).map(lastMoveAt => [{status: 'mate', lastMoveAt}]).orElse([]);
    const ifAskedFor = [
      ...aborted.map(lastMoveAt => ({status: 'aborted', lastMoveAt})),
      ...maybe(going).map(lastMoveAt => [{status: 'started', lastMoveAt}]).orElse([])
    ];
    server.use(http.get(games, ({request}) => {
      const {searchParams} = new URL(request.url);
      if (searchParams.get('vs') !== 'iris_mori') return new HttpResponse('');
      const all = searchParams.get('ongoing') === 'true' ? [...ifAskedFor, ...always] : always;
      return new HttpResponse(lined(all.slice(0, Number(searchParams.get('max')))));
    }));
  };

  test('should be when the last game between them had its last move', async () => {
    havePlayed({finished: 99});

    expect(await lastPlayed()).toBe(99);
  });

  test('should be the last move of a game still going when they have finished none', async () => {
    havePlayed({going: 99});

    expect(await lastPlayed()).toBe(99);
  });

  test('should be the last move of a game still going when they finished one before', async () => {
    havePlayed({finished: 1, going: 99});

    expect(await lastPlayed()).toBe(99);
  });

  test('should be the last move of an older game when the newest has stood still since', async () => {
    havePlayed({finished: 99, going: 1});

    expect(await lastPlayed()).toBe(99);
  });

  test('should not be a game that was aborted', async () => {
    havePlayed({finished: 1, aborted: [99]});

    expect(await lastPlayed()).toBe(1);
  });

  test('should be the last finished game when the nine since were aborted', async () => {
    havePlayed({finished: 1, aborted: Array.from({length: 9}, () => 99)});

    expect(await lastPlayed()).toBe(1);
  });

  test('should be never when their only game was aborted', async () => {
    havePlayed({aborted: [99]});

    expect(await lastPlayed()).toBe('never');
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

  test('should not be told from an older game when the newest cannot be read', async () => {
    answersAt(games, lined([{id: 'iet0Heir'}, {status: 'mate', lastMoveAt: 1}]));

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
