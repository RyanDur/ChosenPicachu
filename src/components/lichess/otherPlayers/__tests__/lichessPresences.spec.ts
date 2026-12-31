import {http, HttpResponse} from 'msw';
import {server} from '@__test_support/server';
import {silentLichess} from '../../__test_support/silentLichess';
import {SteppedRequest} from '../../__test_support/steppedLichess';
import {lichessPresences} from '../lichessPresences';
import {stubbedLichess} from '../__test_support/stubbedLichess';

const {origin: lichess, asked, refusesAt} = stubbedLichess;
const status = `${lichess}/api/users/status`;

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
