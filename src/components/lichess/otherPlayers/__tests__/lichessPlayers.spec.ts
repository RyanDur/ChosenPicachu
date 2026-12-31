import {http, HttpResponse} from 'msw';
import {server} from '@__test_support/server';
import {silentLichess} from '../../__test_support/silentLichess';
import {steppedLichess, SteppedRequest} from '../../__test_support/steppedLichess';
import {lichessPlayers} from '../lichessPlayers';

const lichess = 'https://lichess.test';
const search = `${lichess}/api/player/autocomplete`;
const players = `${lichess}/api/users`;
const theirPage = `${lichess}/api/user/:name`;

const asked = (leaving = new AbortController(), request = steppedLichess().request) =>
  ({...request, leaving: leaving.signal});

const refusesAt = (address: string, status: number): void =>
  server.use(http.all(address, () => new HttpResponse(null, {status})));

describe('searching Lichess for a player', () => {
  const found = async (term: string, request?: SteppedRequest): Promise<readonly string[] | string> =>
    (await lichessPlayers.find({...asked(undefined, request), term}).value)
      .either((names): readonly string[] | string => names, why => why);

  test('should give the names that start with what was typed, as each is written', async () => {
    server.use(http.get(search, ({request}) => {
      const {searchParams} = new URL(request.url);
      return HttpResponse.json({result: searchParams.get('term') === 'iris' && searchParams.get('object') === 'true'
        ? [{id: 'irisviel', name: 'Irisviel'}, {id: 'iris_moreau', name: 'iris_moreau', online: true}] : []});
    }));

    expect(await found('iris')).toEqual(['Irisviel', 'iris_moreau']);
  });

  test('should say Lichess is busy when it refuses a whole name', async () => {
    refusesAt(theirPage, 429);

    expect(await found('zed')).toBe('busy');
  });

  test('should say Lichess is busy', async () => {
    refusesAt(search, 429);

    expect(await found('iris')).toBe('busy');
  });

  test('should say Lichess did not answer', async () => {
    refusesAt(search, 500);

    expect(await found('iris')).toBe('silent');
  });

  test('should be given up on after ten seconds without an answer', async () => {
    const silence = silentLichess.at(search);

    const why = found('iris', silence.request);

    expect(await silence.secondsUntilLetGo()).toBe(10);
    expect(await why).toBe('silent');
  });

  test('should not hold up a move once the player leaves', async () => {
    const silence = silentLichess.at(search);
    const leaving = new AbortController();

    lichessPlayers.find({...asked(leaving, silence.request), term: 'iris'});
    const moves = await silence.asksToMove();

    leaving.abort();

    await vi.waitFor(() => expect(moves).toEqual(['played']));
  });
});

describe('what Lichess can be searched for', () => {
  test('should be two letters or more', () => {
    expect(lichessPlayers.canBeSearchedFor('ab')).toBe(true);
    expect(lichessPlayers.canBeSearchedFor('a')).toBe(false);
  });

  test('should not be something no name starts with', () => {
    expect(lichessPlayers.canBeSearchedFor('_iris')).toBe(false);
    expect(lichessPlayers.canBeSearchedFor('iris m')).toBe(false);
  });
});

describe('the rapid ratings of players on Lichess', () => {
  const rated = async (names: readonly string[], request?: SteppedRequest): Promise<unknown> =>
    (await lichessPlayers.rate({...asked(undefined, request), names}).value)
      .either((ratings): unknown => [...ratings], why => why);

  test('should be asked for in one question', async () => {
    server.use(http.post(players, async ({request}) => HttpResponse.json(
      await request.text() === 'Irisviel,otto_zeller' ? [
        {id: 'otto_zeller', username: 'otto_zeller', perfs: {rapid: {games: 4, rating: 1689}}},
        {id: 'irisviel', username: 'Irisviel', perfs: {rapid: {games: 0, rating: 1500}}}
      ] : [])));

    expect(await rated(['Irisviel', 'otto_zeller'])).toEqual([
      ['otto_zeller', {name: 'otto_zeller', rapid: 1689}], ['Irisviel', {name: 'Irisviel'}]
    ]);
  });

  test('should say Lichess is busy', async () => {
    refusesAt(players, 429);

    expect(await rated(['iris_moreau'])).toBe('busy');
  });

  test('should be given up on after ten seconds without an answer', async () => {
    const silence = silentLichess.at(players);

    const why = rated(['iris_moreau'], silence.request);

    expect(await silence.secondsUntilLetGo()).toBe(10);
    expect(await why).toBe('silent');
  });

  test('should not hold up a move once the player leaves', async () => {
    const silence = silentLichess.at(players);
    const leaving = new AbortController();

    lichessPlayers.rate({...asked(leaving, silence.request), names: ['iris_moreau']});
    const moves = await silence.asksToMove();

    leaving.abort();

    await vi.waitFor(() => expect(moves).toEqual(['played']));
  });
});
