import {delay, http, HttpResponse} from 'msw';
import {heldClock} from '@__test_support/heldClock';
import {server} from '@__test_support/server';
import {computerGame} from '../computerGame';
import {minuteOfRest} from '../minuteOfRest';
import {requests} from '../requests';

const lichess = 'https://lichess.test';
const start = `${lichess}/api/challenge/ai`;
const asked = () => ({
  lichessRequests: requests(minuteOfRest()), lichess, token: 'lio_madeUp', level: 3, color: 'white'
} as const);

const whyNot = async (): Promise<string> =>
  (await computerGame.start(asked()).value).either(() => 'started', why => why);

describe('starting a game against Lichess’s computer', () => {
  afterEach(() => {
    vi.useRealTimers();
  });

  test('should give the game’s id and the color the player got', async () => {
    server.use(http.post(start, () => HttpResponse.json({id: 'Xe0KZgVJ', player: 'black'}, {status: 201})));

    expect(await computerGame.start({...asked(), color: 'either'}).orNull()).toEqual({id: 'Xe0KZgVJ', side: 'black'});
  });

  const sent = async (color: 'white' | 'either'): Promise<unknown[]> => {
    const requestsSent: unknown[] = [];
    server.use(http.post(start, async ({request}) => {
      requestsSent.push({
        authorization: request.headers.get('authorization'),
        fields: Object.fromEntries(new URLSearchParams(await request.text()))
      });
      return HttpResponse.json({id: 'Xe0KZgVJ', player: 'white'}, {status: 201});
    }));
    await computerGame.start({...asked(), color}).value;
    return requestsSent;
  };

  test('should ask for the level and the color, as the player', async () => {
    expect(await sent('white')).toEqual([{authorization: 'Bearer lio_madeUp', fields: {level: '3', color: 'white'}}]);
  });

  test('should leave the color to Lichess when either will do', async () => {
    expect(await sent('either')).toEqual([{authorization: 'Bearer lio_madeUp', fields: {level: '3', color: 'random'}}]);
  });

  test('should say the sign-in has ended when Lichess no longer takes the token', async () => {
    server.use(http.post(start, () => HttpResponse.json({error: 'No such token'}, {status: 401})));

    expect(await whyNot()).toBe('signInEnded');
  });

  test('should say Lichess is busy when it asks for a wait', async () => {
    server.use(http.post(start, () => new HttpResponse(null, {status: 429})));

    expect(await whyNot()).toBe('busy');
  });

  test('should say Lichess is silent when it cannot be reached', async () => {
    server.use(http.post(start, () => HttpResponse.error()));

    expect(await whyNot()).toBe('silent');
  });

  test('should say Lichess is silent when it has not answered in ten seconds', async () => {
    const heard: string[] = [];
    server.use(http.post(start, async () => {
      heard.push('asked');
      await delay('infinite');
      return new HttpResponse(null);
    }));
    heldClock.hold();

    const why = whyNot();
    await vi.waitFor(() => expect(heard).toEqual(['asked']));
    await heldClock.moves(10_000);

    expect(await why).toBe('silent');
  });

  test('should say Lichess refused when it turns the game down', async () => {
    server.use(http.post(start, () => HttpResponse.json({error: 'no'}, {status: 400})));

    expect(await whyNot()).toBe('refused');
  });
});
