import {delay, http, HttpResponse} from 'msw';
import {heldClock} from '@__test_support/heldClock';
import {server} from '@__test_support/server';
import {lichessChat} from '../__test_support/lichessChat';
import {gameChat} from '../gameChat';
import {minuteOfRest} from '../minuteOfRest';
import {onlineGame} from '../onlineGame';
import {requests} from '../requests';

const lichess = 'https://lichess.test';
const start = `${lichess}/api/challenge/ai`;
const asked = () => ({
  lichessRequests: requests(minuteOfRest()), lichess, token: 'lio_madeUp', level: 3, side: 'black'
} as const);

const whyNot = async (): Promise<string> =>
  (await onlineGame.startAgainstTheComputer(asked()).value).either(() => 'started', why => why);

describe('starting a game against Lichess’s computer', () => {
  afterEach(() => {
    vi.useRealTimers();
  });

  test('should give the side the player asked for, whoever Lichess says is to move', async () => {
    server.use(http.post(start, () => HttpResponse.json({id: 'Xe0KZgVJ', player: 'white'}, {status: 201})));

    expect(await onlineGame.startAgainstTheComputer(asked()).orNull()).toEqual({id: 'Xe0KZgVJ', side: 'black'});
  });

  const sent = async (): Promise<unknown[]> => {
    const requestsSent: unknown[] = [];
    server.use(http.post(start, async ({request}) => {
      requestsSent.push({
        authorization: request.headers.get('authorization'),
        fields: Object.fromEntries(new URLSearchParams(await request.text()))
      });
      return HttpResponse.json({id: 'Xe0KZgVJ', player: 'white'}, {status: 201});
    }));
    await onlineGame.startAgainstTheComputer(asked()).value;
    return requestsSent;
  };

  test('should ask for the level and the color, as the player', async () => {
    expect(await sent()).toEqual([{authorization: 'Bearer lio_madeUp', fields: {level: '3', color: 'black'}}]);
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

describe('resigning a game on Lichess', () => {
  test('should tell Lichess which game, as the player', async () => {
    const sent: unknown[] = [];
    server.use(http.post(`${lichess}/api/board/game/:id/resign`, ({params, request}) => {
      sent.push({...params, authorization: request.headers.get('authorization')});
      return HttpResponse.json({ok: true});
    }));

    await onlineGame.resign({
      lichessRequests: requests(minuteOfRest()), lichess, token: 'lio_madeUp', id: 'Xe0KZgVJ'
    }).value;

    expect(sent).toEqual([{id: 'Xe0KZgVJ', authorization: 'Bearer lio_madeUp'}]);
  });
});

describe('answering about a draw in a game on Lichess', () => {
  const draws = `${lichess}/api/board/game/:id/draw/:answer`;

  const asked = () => ({lichessRequests: requests(minuteOfRest()), lichess, token: 'lio_madeUp', id: 'Xe0KZgVJ'});

  const answersHeard = (): unknown[] => {
    const sent: unknown[] = [];
    server.use(http.post(draws, ({params, request}) => {
      sent.push({...params, authorization: request.headers.get('authorization')});
      return HttpResponse.json({ok: true});
    }));
    return sent;
  };

  test('should say yes to the game, as the player, to offer or accept one', async () => {
    const sent = answersHeard();

    await onlineGame.agreesToADraw(asked()).value;

    expect(sent).toEqual([{id: 'Xe0KZgVJ', answer: 'yes', authorization: 'Bearer lio_madeUp'}]);
  });

  test('should say no to the game, as the player, to decline one', async () => {
    const sent = answersHeard();

    await onlineGame.declinesADraw(asked()).value;

    expect(sent).toEqual([{id: 'Xe0KZgVJ', answer: 'no', authorization: 'Bearer lio_madeUp'}]);
  });
});

describe('saying a line in a game on Lichess', () => {
  afterEach(() => {
    vi.useRealTimers();
  });

  const chat = `${lichess}/api/board/game/:id/chat`;

  const said = async (): Promise<string> => (await onlineGame.say({
    lichessRequests: requests(minuteOfRest()), lichess, token: 'lio_madeUp', id: 'Xe0KZgVJ', words: 'good luck & have fun'
  }).value).either(() => 'said', why => why);

  test('should tell the players of its game, as the player', async () => {
    const sent: unknown[] = [];
    server.use(http.post(chat, async ({params, request}) => {
      const fields = Object.fromEntries(new URLSearchParams(await request.text()));
      sent.push({...params, ...fields, authorization: request.headers.get('authorization')});
      return HttpResponse.json({ok: true});
    }));

    expect(await said()).toBe('said');
    expect(sent).toEqual([
      {id: 'Xe0KZgVJ', room: 'player', text: 'good luck & have fun', authorization: 'Bearer lio_madeUp'}
    ]);
  });

  test('should say Lichess refused when it turns the line away', async () => {
    server.use(http.post(chat, () => HttpResponse.json({error: 'no'}, {status: 400})));

    expect(await said()).toBe('refused');
  });

  test('should say Lichess is silent after five seconds, since a move may be waiting behind it', async () => {
    const heard: string[] = [];
    server.use(http.post(chat, () => {
      heard.push('asked');
      return new Promise<Response>(() => undefined);
    }));
    heldClock.hold();

    const why = said();
    await vi.waitFor(() => expect(heard).toEqual(['asked']));
    await heldClock.moves(5000);

    expect(await why).toBe('silent');
  });
});

describe('playing a move in a game on Lichess', () => {
  const moves = `${lichess}/api/board/game/:id/move/:move`;

  const played = async (): Promise<string> => (await onlineGame.play({
    lichessRequests: requests(minuteOfRest()), lichess, token: 'lio_madeUp',
    id: 'Xe0KZgVJ', move: {from: 'e2', to: 'e4'}
  }).value).either(() => 'played', why => why);

  const answeredWith = async (status: number): Promise<string> => {
    server.use(http.post(moves, () => HttpResponse.json({error: 'no'}, {status})));
    return await played();
  };

  test('should send the move to its game, as the player', async () => {
    const sent: unknown[] = [];
    server.use(http.post(moves, ({params, request}) => {
      sent.push({...params, authorization: request.headers.get('authorization')});
      return HttpResponse.json({ok: true});
    }));

    expect(await played()).toBe('played');
    expect(sent).toEqual([{id: 'Xe0KZgVJ', move: 'e2e4', authorization: 'Bearer lio_madeUp'}]);
  });

  test('should say Lichess refused when it turns the move away', async () => {
    expect(await answeredWith(400)).toBe('refused');
  });

  test('should say Lichess is busy when it asks for a wait', async () => {
    expect(await answeredWith(429)).toBe('busy');
  });

  test('should say the sign-in has ended when Lichess no longer takes the token', async () => {
    expect(await answeredWith(401)).toBe('signInEnded');
  });

  test('should not say the move was refused when Lichess is in trouble, since it may have been played', async () => {
    expect(await answeredWith(502)).toBe('silent');
  });

  test('should say Lichess is silent when it cannot be reached', async () => {
    server.use(http.post(moves, () => HttpResponse.error()));

    expect(await played()).toBe('silent');
  });
});

describe('what the player does in a game while its chat is read', () => {
  const sentPastAChatRead = async (
    does: (game: Parameters<typeof onlineGame.resign>[0]) => ReturnType<typeof onlineGame.resign>
  ): Promise<readonly string[]> => {
    const sent: string[] = [];
    server.use(http.post(`${lichess}/api/board/game/Xe0KZgVJ/*`, ({request}) => {
      sent.push(new URL(request.url).pathname);
      return HttpResponse.json({ok: true});
    }));
    const chat = lichessChat.askedAt(lichess);
    const game = {lichessRequests: requests(minuteOfRest()), lichess, token: 'lio_madeUp', id: 'Xe0KZgVJ'};
    gameChat.read({...game, leaving: new AbortController().signal});
    await vi.waitFor(() => expect(chat.tokens).toHaveLength(1));
    does(game);
    await vi.waitFor(() => expect(sent).toHaveLength(1));
    return sent;
  };

  test('should send a move without waiting for the chat', async () => {
    expect(await sentPastAChatRead(game => onlineGame.play({...game, move: {from: 'e2', to: 'e4'}})))
      .toEqual(['/api/board/game/Xe0KZgVJ/move/e2e4']);
  });

  test('should resign without waiting for the chat', async () => {
    expect(await sentPastAChatRead(onlineGame.resign)).toEqual(['/api/board/game/Xe0KZgVJ/resign']);
  });

  test('should agree to a draw without waiting for the chat', async () => {
    expect(await sentPastAChatRead(onlineGame.agreesToADraw)).toEqual(['/api/board/game/Xe0KZgVJ/draw/yes']);
  });

  test('should decline a draw without waiting for the chat', async () => {
    expect(await sentPastAChatRead(onlineGame.declinesADraw)).toEqual(['/api/board/game/Xe0KZgVJ/draw/no']);
  });
});
