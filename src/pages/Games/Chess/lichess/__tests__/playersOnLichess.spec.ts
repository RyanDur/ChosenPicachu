import {http, HttpResponse} from 'msw';
import {server} from '@__test_support/server';
import {minuteOfRest} from '../minuteOfRest';
import {playersOnLichess} from '../playersOnLichess';
import {requests} from '../requests';

const lichess = 'https://lichess.test';
const search = `${lichess}/api/player/autocomplete`;
const players = `${lichess}/api/users`;
const theirPage = `${lichess}/api/user/:name`;

const asked = () => ({lichessRequests: requests(minuteOfRest()), lichess, leaving: new AbortController().signal});

const refusesAt = (address: string, status: number): void =>
  server.use(http.all(address, () => new HttpResponse(null, {status})));

describe('searching Lichess for a player', () => {
  const found = async (term: string): Promise<readonly string[] | string> =>
    (await playersOnLichess.find({...asked(), term}).value)
      .either((names): readonly string[] | string => names, why => why);

  test('should give the names that start with what was typed, as each is written', async () => {
    server.use(http.get(search, ({request}) => {
      const {searchParams} = new URL(request.url);
      return HttpResponse.json({result: searchParams.get('term') === 'iris' && searchParams.get('object') === 'true'
        ? [{id: 'irisviel', name: 'Irisviel'}, {id: 'iris_moreau', name: 'iris_moreau', online: true}] : []});
    }));

    expect(await found('iris')).toEqual(['Irisviel', 'iris_moreau']);
  });

  // autocomplete takes three letters or more, and answers three with an exact name only (userId.scala:94,
  // Cached.scala:83-85), while a player's own page takes a name of two (userId.scala:63,88), lichess-org/lila
  test('should look up a name of two or three letters whole', async () => {
    server.use(http.get(theirPage, ({params}) => params.name === 'ab'
      ? HttpResponse.json({id: 'ab', username: 'Ab'})
      : new HttpResponse(null, {status: 404})));

    expect(await found('ab')).toEqual(['Ab']);
  });

  test('should find nobody when no player has that whole name', async () => {
    refusesAt(theirPage, 404);

    expect(await found('zed')).toEqual([]);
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
});

describe('what Lichess can be searched for', () => {
  test('should be two letters or more', () => {
    expect(playersOnLichess.canBeSearchedFor('ab')).toBe(true);
    expect(playersOnLichess.canBeSearchedFor('a')).toBe(false);
  });

  test('should not be something no name starts with', () => {
    expect(playersOnLichess.canBeSearchedFor('_iris')).toBe(false);
    expect(playersOnLichess.canBeSearchedFor('iris m')).toBe(false);
  });
});

describe('the rapid ratings of players on Lichess', () => {
  const rated = async (...names: readonly string[]): Promise<unknown> =>
    (await playersOnLichess.rate({...asked(), names}).value).either((ratings): unknown => [...ratings], why => why);

  test('should be asked for in one question', async () => {
    server.use(http.post(players, async ({request}) => HttpResponse.json(
      await request.text() === 'Irisviel,otto_zeller' ? [
        {id: 'otto_zeller', username: 'otto_zeller', perfs: {rapid: {games: 4, rating: 1689}}},
        {id: 'irisviel', username: 'Irisviel', perfs: {rapid: {games: 0, rating: 1500}}}
      ] : [])));

    expect(await rated('Irisviel', 'otto_zeller')).toEqual([
      ['otto_zeller', {name: 'otto_zeller', rapid: 1689}], ['Irisviel', {name: 'Irisviel'}]
    ]);
  });

  test('should say Lichess is busy', async () => {
    refusesAt(players, 429);

    expect(await rated('iris_moreau')).toBe('busy');
  });
});
