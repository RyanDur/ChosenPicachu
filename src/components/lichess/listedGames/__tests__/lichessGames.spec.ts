import {http, HttpResponse} from 'msw';
import {server} from '@__test_support/server';
import {lichessGames, GameList} from '../lichessGames';
import {steppedLichess, SteppedRequest} from '../../__test_support/steppedLichess';
import {listedGames} from '../../__test_support/listedGames';
import {silentLichess} from '../../__test_support/silentLichess';

const lichess = 'https://lichess.test';
const playing = `${lichess}/api/account/playing`;

const asked = (leaving = new AbortController(), request = steppedLichess().request) =>
  ({...request, token: 'lio_madeUp', name: 'Ryan_D', leaving: leaving.signal});

const listed = async (request?: SteppedRequest): Promise<GameList | null> =>
  lichessGames.list(asked(undefined, request)).orNull();

const outcome = async (request?: SteppedRequest): Promise<string> =>
  (await lichessGames.list(asked(undefined, request)).value).either(() => 'listed', why => why);

describe('the games a player has on Lichess', () => {
  test('should list a game still going against the computer, as it stands', async () => {
    listedGames.areAt(lichess, {going: [listedGames.going({id: 'Qw8FX7qv', level: 6, side: 'black'})]});

    expect((await listed())?.going).toMatchObject([
      {
        id: 'Qw8FX7qv', opponent: {type: 'computer', level: 6}, side: 'black',
        position: {turn: 'black', movesPlayed: 1}
      }
    ]);
  });

  test('should not ask for the finished games of a player who has left', async () => {
    const leaving = new AbortController();
    const {sent} = listedGames.areHeldAt(lichess, {});
    const list = lichessGames.list(asked(leaving)).value;
    await vi.waitFor(() => expect(sent).toHaveLength(1));

    leaving.abort();
    await list;

    expect(sent.map(({path}) => path)).toEqual(['/api/account/playing']);
  });

  test('should ask for nothing when the player left before its turn came', async () => {
    const leaving = new AbortController();
    const sent = listedGames.areAt(lichess, {});
    const list = lichessGames.list(asked(leaving)).value;

    leaving.abort();
    await list;

    expect(sent).toEqual([]);
  });

  test('should keep Lichess’s order for the games still going', async () => {
    listedGames.areAt(lichess, {going: [listedGames.going({id: 'urgent01'}), listedGames.going({id: 'anytime1'})]});

    expect((await listed())?.going.map(({id}) => id)).toEqual(['urgent01', 'anytime1']);
  });

  test('should list a game still going against a person, with their name', async () => {
    listedGames.areAt(lichess, {going: [listedGames.goingAgainstPerson({side: 'black'})]});

    expect((await listed())?.going).toMatchObject([
      {id: 'aPerson1', opponent: {type: 'person', name: 'iris_mori'}, side: 'black'}
    ]);
  });

  test('should leave a person’s title out of their name', async () => {
    listedGames.areAt(lichess, {going: [listedGames.goingAgainstTitledPerson()]});

    expect((await listed())?.going.map(({opponent}) => opponent)).toEqual([{type: 'person', name: 'iris_mori'}]);
  });

  test('should give no name to a person without an account', async () => {
    listedGames.areAt(lichess, {going: [listedGames.goingAgainstSomeoneWithoutAccount()]});

    expect((await listed())?.going.map(({opponent}) => opponent)).toEqual([{type: 'person'}]);
  });

  test('should say a game against a person is hidden when Lichess hides its board', async () => {
    listedGames.areAt(lichess, {going: [listedGames.goingAgainstPerson({fen: listedGames.hiddenBoard})]});

    expect(await listed()).toMatchObject({going: [], hidden: ['aPerson1']});
  });

  test('should leave out a game still going of another kind of chess', async () => {
    listedGames.areAt(lichess, {going: [
      {...listedGames.going({id: 'fromSet1'}), variant: {key: 'fromPosition', name: 'From Position'}},
      listedGames.going({id: 'Qw8FX7qv'})
    ]});

    expect((await listed())?.going.map(({id}) => id)).toEqual(['Qw8FX7qv']);
  });

  test('should list a finished game with how it ended and when', async () => {
    listedGames.areAt(lichess, {finished: [
      listedGames.finished({id: 'iet0Heir', level: 2, side: 'black', status: 'mate', winner: 'white', lastMoveAt: 99})
    ]});

    expect((await listed())?.finished).toMatchObject([
      {
        id: 'iet0Heir', opponent: {type: 'computer', level: 2}, side: 'black', lastPlayed: 99,
        ending: {type: 'checkmated', side: 'black'}
      }
    ]);
  });

  test('should list a finished game against the computer that Lichess gives no source', async () => {
    listedGames.areAt(lichess, {finished: [{...listedGames.finished({id: 'iet0Heir'}), source: null}]});

    expect((await listed())?.finished.map(({id}) => id)).toEqual(['iet0Heir']);
  });

  test('should say who resigned when Lichess names only the winner', async () => {
    listedGames.areAt(lichess, {finished: [listedGames.finished({status: 'resign', winner: 'black'})]});

    expect((await listed())?.finished).toMatchObject([{ending: {type: 'resigned', side: 'white'}}]);
  });

  test('should list a finished game against a friend, with their name', async () => {
    listedGames.areAt(lichess, {finished: [listedGames.finishedAgainstPerson('friend')]});

    expect((await listed())?.finished).toMatchObject([
      {id: 'aPerson2', opponent: {type: 'person', name: 'iris_mori'}, side: 'white'}
    ]);
  });

  test('should leave out a finished game against a stranger', async () => {
    listedGames.areAt(lichess, {finished: [
      listedGames.finishedAgainstPerson('lobby'), listedGames.finished({id: 'iet0Heir'})
    ]});

    expect((await listed())?.finished.map(({id}) => id)).toEqual(['iet0Heir']);
  });

  test('should leave out a finished game of another kind of chess', async () => {
    listedGames.areAt(lichess, {finished: [
      {...listedGames.finished(), variant: 'fromPosition'}, listedGames.finished({id: 'iet0Heir'})
    ]});

    expect((await listed())?.finished.map(({id}) => id)).toEqual(['iet0Heir']);
  });

  test('should count the moves a finished game had', async () => {
    listedGames.areAt(lichess, {finished: [listedGames.finished({
      lastFen: 'rnbqkbnr/pppp1ppp/8/4p3/4PP2/8/PPPP2PP/RNBQKBNR b KQkq - 0 1', moves: 'e4 e5 f4'
    })]});

    expect((await listed())?.finished.map(({position}) => position.movesPlayed)).toEqual([3]);
  });

  test('should leave out a game it cannot read, and list the rest', async () => {
    listedGames.areAt(lichess, {finished: [
      {...listedGames.finished(), lastFen: 'no position'}, listedGames.finished({id: 'iet0Heir'})
    ]});

    expect((await listed())?.finished.map(({id}) => id)).toEqual(['iet0Heir']);
  });

  test('should list a game that ended between the two answers once, as finished', async () => {
    listedGames.areAt(lichess, {
      going: [listedGames.going({id: 'iet0Heir'})], finished: [listedGames.finished({id: 'iet0Heir'})]
    });

    const both = await listed();

    expect(both?.going).toEqual([]);
    expect(both?.finished.map(({id}) => id)).toEqual(['iet0Heir']);
  });

  test('should ask as the player, for the fifty newest casual games', async () => {
    const sent = listedGames.areAt(lichess, {});

    await listed();

    expect(sent).toEqual([
      {path: '/api/account/playing', authorization: 'Bearer lio_madeUp', asked: {nb: '50'}},
      {
        path: '/api/games/user/Ryan_D',
        authorization: 'Bearer lio_madeUp',
        asked: {
          max: '50', rated: 'false', perfType: 'ultraBullet,bullet,blitz,rapid,classical,correspondence',
          lastFen: 'true', moves: 'true', tags: 'false'
        }
      }
    ]);
  });

  test('should say the sign-in has ended when Lichess no longer takes the token', async () => {
    server.use(http.get(playing, () => HttpResponse.json({error: 'No such token'}, {status: 401})));

    expect(await outcome()).toBe('signInEnded');
  });

  test('should say Lichess is busy when it asks for a wait', async () => {
    server.use(http.get(playing, () => new HttpResponse(null, {status: 429})));

    expect(await outcome()).toBe('busy');
  });

  test('should say Lichess is silent when it cannot be reached', async () => {
    server.use(http.get(playing, () => HttpResponse.error()));

    expect(await outcome()).toBe('silent');
  });

  test('should tell which games Lichess keeps hidden from a blindfold player', async () => {
    listedGames.areAt(lichess, {going: [
      listedGames.going({id: 'blindfld', fen: listedGames.hiddenBoard}), listedGames.going({id: 'Qw8FX7qv'})
    ]});

    expect(await listed()).toMatchObject({going: [{id: 'Qw8FX7qv'}], hidden: ['blindfld']});
  });

  test('should not call a game hidden when its board cannot be read for another reason', async () => {
    listedGames.areAt(lichess, {going: [listedGames.going({fen: 'not a board'})]});

    expect(await listed()).toMatchObject({going: [], hidden: []});
  });

  test('should not call a game hidden when it ended between the two requests', async () => {
    listedGames.areAt(lichess, {
      going: [listedGames.going({id: 'iet0Heir', fen: listedGames.hiddenBoard})],
      finished: [listedGames.finished({id: 'iet0Heir'})]
    });

    expect(await listed()).toMatchObject({finished: [{id: 'iet0Heir'}], hidden: []});
  });

  test('should list the games still going, and say why, when only the finished games are refused', async () => {
    listedGames.areAt(lichess, {going: [listedGames.going({id: 'Qw8FX7qv'})]});
    listedGames.finishedAreRefusedAt(lichess, 429);

    expect(await listed()).toMatchObject({going: [{id: 'Qw8FX7qv'}], finished: [], type: 'onlyGoing', why: 'busy'});
  });

  test('should list the games still going when Lichess is silent about the finished ones', async () => {
    listedGames.areAt(lichess, {going: [listedGames.going({id: 'Qw8FX7qv'})]});
    listedGames.finishedAreRefusedAt(lichess, 500);

    expect(await listed()).toMatchObject({going: [{id: 'Qw8FX7qv'}], finished: [], type: 'onlyGoing', why: 'silent'});
  });

  test('should list nothing when the sign-in ends before the finished games are asked for', async () => {
    listedGames.areAt(lichess, {going: [listedGames.going()]});
    listedGames.finishedAreRefusedAt(lichess, 401);

    expect(await outcome()).toBe('signInEnded');
  });

  test('should be given up on after ten seconds without an answer', async () => {
    const silence = silentLichess.at(playing);

    const why = outcome(silence.request);

    expect(await silence.secondsUntilLetGo()).toBe(10);
    expect(await why).toBe('silent');
  });

  describe('when Lichess never sends the finished ones', () => {
    const finishedSilence = () => {
      listedGames.areAt(lichess, {going: [listedGames.going({id: 'Qw8FX7qv'})]});
      return silentLichess.at(`${lichess}/api/games/user/:name`);
    };

    test('should list the games still going after ten seconds', async () => {
      const silence = finishedSilence();

      const list = listed(silence.request);

      expect(await silence.secondsUntilLetGo()).toBe(10);
      expect(await list).toMatchObject({going: [{id: 'Qw8FX7qv'}], type: 'onlyGoing', why: 'silent'});
    });

    test('should not hold up a move once the player leaves', async () => {
      const silence = finishedSilence();
      const leaving = new AbortController();

      lichessGames.list(asked(leaving, silence.request));
      const moves = await silence.asksToMove();

      leaving.abort();

      await vi.waitFor(() => expect(moves).toEqual(['played']));
    });
  });
});
