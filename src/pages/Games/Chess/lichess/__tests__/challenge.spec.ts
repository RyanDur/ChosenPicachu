import {asyncSuccess} from '@ryandur/sand';
import {delay, http, HttpResponse} from 'msw';
import {HTTPError} from '@transport';
import {heldClock} from '@__test_support/heldClock';
import {server} from '@__test_support/server';
import {challenge, ChallengeNews} from '../challenge';
import {minuteOfRest} from '../minuteOfRest';
import {requests} from '../requests';

const lichess = 'https://lichess.test';

const aSecond = 1000;

// the fields Lichess's JsonView.scala writes for a challenge, cut down to the ones a reader would tell it by
const sentChallenge = {id: 'Xe0KZgVJ', status: 'created', rated: false, color: 'white', finalColor: 'white'};

type Answer = {readonly sends: (line: object) => void; readonly staysOpen: () => void;
  readonly closes: () => void; readonly breaks: () => void; readonly isLetGo: () => boolean;};

const answersAt = () => {
  const answers: Answer[] = [];
  const encoder = new TextEncoder();
  server.use(http.post(`${lichess}/api/challenge/:name`, ({request}) => new HttpResponse(
    new ReadableStream<Uint8Array>({
      start: body => {
        const breaks = (): void => body.error(new Error('the line went dead'));
        // a browser breaks the body off when its request is aborted, and msw does not
        request.signal.addEventListener('abort', breaks);
        answers.push({
          sends: line => body.enqueue(encoder.encode(`${JSON.stringify(line)}\n`)),
          staysOpen: () => body.enqueue(encoder.encode('\n')),
          closes: () => body.close(),
          breaks,
          isLetGo: () => request.signal.aborted
        });
      }
    })
  )));
  return (): Promise<Answer> => vi.waitFor(() => {
    expect(answers).toHaveLength(1);
    return answers[0];
  });
};

const challenges = (lichessRequests = requests(minuteOfRest()), {friend = 'iris_mori', isListed = true} = {}) => {
  const heard: ChallengeNews[] = [];
  const letsGo = challenge.send(
    {lichessRequests, lichess, token: 'lio_madeUp', friend, isListed, side: 'white'},
    news => void heard.push(news)
  );
  const told = (count: number): Promise<readonly ChallengeNews[]> => vi.waitFor(() => {
    expect(heard).toHaveLength(count);
    return heard;
  });
  return {heard, letsGo, told};
};

const isWaiting = async () => {
  const answer = answersAt();
  const challenged = challenges();
  const body = await answer();
  body.sends(sentChallenge);
  await challenged.told(1);
  return {...challenged, body};
};

describe('challenging a friend on Lichess', () => {
  afterEach(() => {
    vi.useRealTimers();
  });

  test('should ask them, as the player, for a casual game that Lichess keeps open', async () => {
    const sent: unknown[] = [];
    server.use(http.post(`${lichess}/api/challenge/:name`, async ({params, request}) => {
      sent.push({
        ...params, authorization: request.headers.get('authorization'),
        fields: Object.fromEntries(new URLSearchParams(await request.text()))
      });
      return new HttpResponse('');
    }));

    challenges();

    await vi.waitFor(() => expect(sent).toEqual([{
      name: 'iris_mori', authorization: 'Bearer lio_madeUp',
      fields: {rated: 'false', color: 'white', keepAliveStream: 'true'}
    }]));
  });

  test('should ask for the clock the player chose', async () => {
    const sent: unknown[] = [];
    server.use(http.post(`${lichess}/api/challenge/:name`, async ({request}) => {
      sent.push(Object.fromEntries(new URLSearchParams(await request.text())));
      return new HttpResponse('');
    }));

    challenge.send({
      lichessRequests: requests(minuteOfRest()), lichess, token: 'lio_madeUp', friend: 'iris_mori', isListed: true,
      side: 'white', clock: {type: 'eachMove', days: 3}
    }, () => undefined);

    await vi.waitFor(() => expect(sent).toEqual([expect.objectContaining({days: '3'})]));
  });

  test('should let a move be sent while the challenge waits', async () => {
    const lichessRequests = requests(minuteOfRest());
    const answer = answersAt();
    const {told} = challenges(lichessRequests);
    (await answer()).sends(sentChallenge);
    await told(1);

    const move = await lichessRequests.ask(() => asyncSuccess<string, HTTPError>('moved')).value;

    expect(move.either(moved => moved, error => error)).toBe('moved');
  });

  test('should tell that they accepted, with the game', async () => {
    const {told, body} = await isWaiting();

    body.sends({done: 'accepted'});
    body.closes();

    expect(await told(2)).toEqual([{type: 'waiting', id: 'Xe0KZgVJ'}, {type: 'accepted', id: 'Xe0KZgVJ'}]);
  });

  test('should tell that they declined', async () => {
    const {told, body} = await isWaiting();

    body.sends({done: 'declined'});
    body.closes();

    expect(await told(2)).toEqual([{type: 'waiting', id: 'Xe0KZgVJ'}, {type: 'declined'}]);
  });

  test('should tell that the player canceled it on Lichess', async () => {
    const {told, body} = await isWaiting();

    body.sends({done: 'canceled'});
    body.closes();

    expect(await told(2)).toEqual([{type: 'waiting', id: 'Xe0KZgVJ'}, {type: 'canceled'}]);
  });

  test('should tell that it lost sight of the challenge when the connection drops', async () => {
    const {told, body} = await isWaiting();

    body.breaks();

    expect(await told(2)).toEqual([{type: 'waiting', id: 'Xe0KZgVJ'}, {type: 'lost'}]);
  });

  test('should tell the same when Lichess closes the answer without saying what came of it', async () => {
    const {told, body} = await isWaiting();

    body.closes();

    expect(await told(2)).toEqual([{type: 'waiting', id: 'Xe0KZgVJ'}, {type: 'lost'}]);
  });

  test('should tell the same after twenty seconds without a line', async () => {
    heldClock.hold();
    const {told} = await isWaiting();

    await heldClock.moves(20 * aSecond);

    expect(await told(2)).toEqual([{type: 'waiting', id: 'Xe0KZgVJ'}, {type: 'lost'}]);
  });

  test('should go on waiting while Lichess sends empty lines', async () => {
    heldClock.hold();
    const {told, body} = await isWaiting();
    await heldClock.moves(15 * aSecond);
    body.staysOpen();
    await heldClock.moves(15 * aSecond);

    body.sends({done: 'accepted'});

    expect(await told(2)).toEqual([{type: 'waiting', id: 'Xe0KZgVJ'}, {type: 'accepted', id: 'Xe0KZgVJ'}]);
  });

  test('should let go of the challenge, and tell nothing more, when asked to', async () => {
    const {heard, letsGo, body} = await isWaiting();

    letsGo();

    await vi.waitFor(() => expect(body.isLetGo()).toBe(true));
    expect(heard).toEqual([{type: 'waiting', id: 'Xe0KZgVJ'}]);
  });
});

describe('a challenge Lichess does not send', () => {
  afterEach(() => {
    vi.useRealTimers();
  });

  const answeredWith = (status: number): void =>
    server.use(http.post(`${lichess}/api/challenge/:name`, () => HttpResponse.json({error: 'no'}, {status})));

  test('should be refused when Lichess turns it down', async () => {
    answeredWith(400);

    expect(await challenges().told(1)).toEqual([{type: 'notSent', why: 'refused'}]);
  });

  test('should be for a sign-in that ended when Lichess no longer takes the token', async () => {
    answeredWith(401);

    expect(await challenges().told(1)).toEqual([{type: 'notSent', why: 'signInEnded'}]);
  });

  test('should be for a busy Lichess when it asks for a wait', async () => {
    answeredWith(429);

    expect(await challenges().told(1)).toEqual([{type: 'notSent', why: 'busy'}]);
  });

  test('should be for a silent Lichess when it cannot be reached', async () => {
    server.use(http.post(`${lichess}/api/challenge/:name`, () => HttpResponse.error()));

    expect(await challenges().told(1)).toEqual([{type: 'notSent', why: 'silent'}]);
  });

  test('should be for a silent Lichess when it has not answered in ten seconds', async () => {
    const asked: string[] = [];
    server.use(http.post(`${lichess}/api/challenge/:name`, async () => {
      asked.push('asked');
      await delay('infinite');
      return new HttpResponse(null);
    }));
    heldClock.hold();
    const {told} = challenges();
    await vi.waitFor(() => expect(asked).toEqual(['asked']));

    await heldClock.moves(10 * aSecond);

    expect(await told(1)).toEqual([{type: 'notSent', why: 'silent'}]);
  });
});

// Lichess refuses a name nobody has with the same 400 as a friend who takes no challenges (Challenge.scala)
describe('a refused challenge to a name that is not on the list of friends', () => {
  afterEach(() => {
    vi.useRealTimers();
  });

  type LookedUp = {readonly name: unknown; readonly authorization: string | null};

  const refusedAndLookedUp = (answer: () => Response | Promise<Response>): LookedUp[] => {
    const lookedUp: LookedUp[] = [];
    server.use(
      http.post(`${lichess}/api/challenge/:name`, () => HttpResponse.json({error: 'no'}, {status: 400})),
      http.get(`${lichess}/api/user/:name`, ({params, request}) => {
        lookedUp.push({name: params.name, authorization: request.headers.get('authorization')});
        return answer();
      })
    );
    return lookedUp;
  };

  const challengesUnlisted = (friend = 'iris_mori') =>
    challenges(requests(minuteOfRest()), {friend, isListed: false});

  test('should be to nobody when Lichess has no such player', async () => {
    refusedAndLookedUp(() => HttpResponse.json({error: 'Not found'}, {status: 404}));

    expect(await challengesUnlisted().told(1)).toEqual([{type: 'notSent', why: 'noSuchPlayer'}]);
  });

  test('should be refused when Lichess has the player', async () => {
    refusedAndLookedUp(() => HttpResponse.json({id: 'iris_mori', username: 'iris_mori'}));

    expect(await challengesUnlisted().told(1)).toEqual([{type: 'notSent', why: 'refused'}]);
  });

  test('should be refused when the player cannot be looked up', async () => {
    refusedAndLookedUp(() => HttpResponse.error());

    expect(await challengesUnlisted().told(1)).toEqual([{type: 'notSent', why: 'refused'}]);
  });

  test('should be refused when Lichess is too busy to look the player up', async () => {
    refusedAndLookedUp(() => new HttpResponse(null, {status: 429}));

    expect(await challengesUnlisted().told(1)).toEqual([{type: 'notSent', why: 'refused'}]);
  });

  test('should be refused when the player has not been looked up in ten seconds', async () => {
    const lookedUp = refusedAndLookedUp(async () => {
      await delay('infinite');
      return new HttpResponse(null);
    });
    heldClock.hold();
    const {told} = challengesUnlisted();
    await vi.waitFor(() => expect(lookedUp).toHaveLength(1));

    await heldClock.moves(10 * aSecond);

    expect(await told(1)).toEqual([{type: 'notSent', why: 'refused'}]);
  });

  test('should look the name up as it was typed, and not as the player', async () => {
    const lookedUp = refusedAndLookedUp(() => HttpResponse.json({error: 'Not found'}, {status: 404}));

    await challengesUnlisted('iris/mori?').told(1);

    expect(lookedUp).toEqual([{name: 'iris/mori?', authorization: null}]);
  });

  test('should not look up a friend who is on the list', async () => {
    const lookedUp = refusedAndLookedUp(() => HttpResponse.json({error: 'Not found'}, {status: 404}));

    expect(await challenges().told(1)).toEqual([{type: 'notSent', why: 'refused'}]);
    expect(lookedUp).toEqual([]);
  });

  test('should tell nothing once it is let go while the player is looked up', async () => {
    const answers: ((answer: Response) => void)[] = [];
    const lookedUp = refusedAndLookedUp(() => new Promise<Response>(resolve => answers.push(resolve)));
    const lichessRequests = requests(minuteOfRest());
    const {heard, letsGo} = challenges(lichessRequests, {isListed: false});
    await vi.waitFor(() => expect(lookedUp).toHaveLength(1));

    letsGo();
    answers.forEach(answer => answer(HttpResponse.json({error: 'Not found'}, {status: 404})));
    await lichessRequests.ask(() => asyncSuccess<string, HTTPError>('after it')).value;

    expect(heard).toEqual([]);
  });
});
