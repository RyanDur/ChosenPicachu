import {asyncSuccess} from '@ryandur/sand';
import {delay, http, HttpResponse} from 'msw';
import {timeLengths} from '@components/dates';
import {HTTPError} from '@transport';
import {server} from '@__test_support/server';
import {lichessChallenge} from '../../__test_support';
import {challenge, ChallengeNews} from '../challenge';
import {silentLichess} from '../../__test_support/silentLichess';
import {steppedLichess, SteppedRequest} from '../../__test_support/steppedLichess';

const {millisecondsInSecond} = timeLengths;

const lichess = 'https://lichess.test';

const challenges = (request = steppedLichess().request, {friend = 'iris_mori', isListed = true} = {}) => {
  const heard: ChallengeNews[] = [];
  const letsGo = challenge.send(
    {...request, token: 'lio_madeUp', friend, isListed, side: 'white'},
    news => void heard.push(news)
  );
  const told = (count: number): Promise<readonly ChallengeNews[]> => vi.waitFor(() => {
    expect(heard).toHaveLength(count);
    return heard;
  });
  return {heard, letsGo, told};
};

const isWaiting = async () => {
  const answer = lichessChallenge.answersAt(lichess);
  const {request, passes, waitStarts} = steppedLichess();
  const challenged = challenges(request);
  const body = await answer();
  body.sends(lichessChallenge.sent);
  await challenged.told(1);
  return {...challenged, body, passes, waitStarts};
};

describe('challenging a friend on Lichess', () => {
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
      ...steppedLichess().request, token: 'lio_madeUp', friend: 'iris_mori', isListed: true,
      side: 'white', clock: {type: 'eachMove', days: 3}
    }, () => undefined);

    await vi.waitFor(() => expect(sent).toEqual([expect.objectContaining({days: '3'})]));
  });

  test('should let a move be sent while the challenge waits', async () => {
    const {request} = steppedLichess();
    const answer = lichessChallenge.answersAt(lichess);
    const {told} = challenges(request);
    (await answer()).sends(lichessChallenge.sent);
    await told(1);

    const move = await request.lichessRequests.ask(() => asyncSuccess<string, HTTPError>('moved')).value;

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

  test('should tell nothing that comes in the same breath after they declined', async () => {
    const {heard, body} = await isWaiting();

    body.sendsTogether([{done: 'declined'}, lichessChallenge.sent]);

    await vi.waitFor(() => expect(body.isLetGo()).toBe(true));
    expect(heard).toEqual([{type: 'waiting', id: 'Xe0KZgVJ'}, {type: 'declined'}]);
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

  // Lichess takes a challenge with a clock off the friend's list twenty seconds after its stream closes
  // (ChallengeApi.sweep, lichess-org/lila), so silence keeps it
  test('should go on waiting through a minute without a line', async () => {
    const {told, body, passes} = await isWaiting();
    await passes(60 * millisecondsInSecond);

    body.sends({done: 'accepted'});

    expect(await told(2)).toEqual([{type: 'waiting', id: 'Xe0KZgVJ'}, {type: 'accepted', id: 'Xe0KZgVJ'}]);
  });

  test('should go on waiting while Lichess sends empty lines', async () => {
    const {told, body, passes, waitStarts} = await isWaiting();
    await passes(15 * millisecondsInSecond);
    body.staysOpen();
    await waitStarts(75 * millisecondsInSecond);
    await passes(15 * millisecondsInSecond);

    body.sends({done: 'accepted'});

    expect(await told(2)).toEqual([{type: 'waiting', id: 'Xe0KZgVJ'}, {type: 'accepted', id: 'Xe0KZgVJ'}]);
  });

  test('should go on waiting past 75 seconds while Lichess sends an empty line every 50', async () => {
    const {told, body, passes, waitStarts} = await isWaiting();
    await passes(50 * millisecondsInSecond);
    body.staysOpen();
    await waitStarts(75 * millisecondsInSecond);
    await passes(50 * millisecondsInSecond);

    body.sends({done: 'accepted'});

    expect(await told(2)).toEqual([{type: 'waiting', id: 'Xe0KZgVJ'}, {type: 'accepted', id: 'Xe0KZgVJ'}]);
  });

  test('should lose sight of the challenge after 75 seconds without a line', async () => {
    const {told, passes} = await isWaiting();

    await passes(75 * millisecondsInSecond);

    expect(await told(2)).toEqual([{type: 'waiting', id: 'Xe0KZgVJ'}, {type: 'lost'}]);
  });

  test('should let go of the challenge, and tell nothing more, when asked to', async () => {
    const {heard, letsGo, body} = await isWaiting();

    letsGo();

    await vi.waitFor(() => expect(body.isLetGo()).toBe(true));
    expect(heard).toEqual([{type: 'waiting', id: 'Xe0KZgVJ'}]);
  });
});

describe('a challenge Lichess does not send', () => {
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

  test('should not blame the friend when Lichess fails', async () => {
    answeredWith(500);

    expect(await challenges().told(1)).toEqual([{type: 'notSent', why: 'silent'}]);
  });

  test('should not blame the friend when Lichess is unavailable', async () => {
    answeredWith(503);

    expect(await challenges().told(1)).toEqual([{type: 'notSent', why: 'silent'}]);
  });

  test('should not blame the friend when Lichess turns the request away', async () => {
    answeredWith(403);

    expect(await challenges().told(1)).toEqual([{type: 'notSent', why: 'silent'}]);
  });

  test('should not blame the friend when Lichess answers in a way it never has', async () => {
    answeredWith(404);

    expect(await challenges().told(1)).toEqual([{type: 'notSent', why: 'silent'}]);
  });

  test('should be for a silent Lichess when it cannot be reached', async () => {
    server.use(http.post(`${lichess}/api/challenge/:name`, () => HttpResponse.error()));

    expect(await challenges().told(1)).toEqual([{type: 'notSent', why: 'silent'}]);
  });

  test('should be for a silent Lichess when it has not answered in ten seconds', async () => {
    const silence = silentLichess.at(`${lichess}/api/challenge/:name`);

    const {told} = challenges(silence.request);

    expect(await silence.secondsUntilLetGo()).toBe(10);
    expect(await told(1)).toEqual([{type: 'notSent', why: 'silent'}]);
  });
});

// Lichess refuses a name nobody has with the same 400 as a friend who takes no challenges (Challenge.scala)
describe('a refused challenge to a name that is not on the list of friends', () => {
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

  const challengesUnlisted = (request?: SteppedRequest, friend = 'iris_mori') =>
    challenges(request, {friend, isListed: false});

  test('should be to nobody when Lichess has no such player', async () => {
    refusedAndLookedUp(() => HttpResponse.json({error: 'Not found'}, {status: 404}));

    expect(await challengesUnlisted().told(1)).toEqual([{type: 'notSent', why: 'noSuchPlayer'}]);
  });

  test('should be refused when Lichess has the player', async () => {
    refusedAndLookedUp(() => HttpResponse.json({id: 'iris_mori', username: 'iris_mori'}));

    expect(await challengesUnlisted().told(1)).toEqual([{type: 'notSent', why: 'refused'}]);
  });

  test('should not be heard from Lichess when the player cannot be looked up', async () => {
    refusedAndLookedUp(() => HttpResponse.error());

    expect(await challengesUnlisted().told(1)).toEqual([{type: 'notSent', why: 'silent'}]);
  });

  test('should not be heard from Lichess when it fails to look the player up', async () => {
    refusedAndLookedUp(() => new HttpResponse(null, {status: 500}));

    expect(await challengesUnlisted().told(1)).toEqual([{type: 'notSent', why: 'silent'}]);
  });

  test('should find Lichess busy when it is too busy to look the player up', async () => {
    refusedAndLookedUp(() => new HttpResponse(null, {status: 429}));

    expect(await challengesUnlisted().told(1)).toEqual([{type: 'notSent', why: 'busy'}]);
  });

  const heldChallenge = () => {
    const answers: (() => void)[] = [];
    server.use(http.post(`${lichess}/api/challenge/:name`, () => new Promise<Response>(resolve => {
      answers.push(() => resolve(HttpResponse.json({error: 'no'}, {status: 400})));
    })));
    const asked = (): Promise<void> => vi.waitFor(() => expect(answers).toHaveLength(1));
    const refuses = async (): Promise<void> => {
      await asked();
      answers[0]();
    };
    return {asked, refuses};
  };

  test('should not be heard from Lichess when the player has not been looked up in ten seconds', async () => {
    const {refuses} = heldChallenge();
    const silence = silentLichess.at(`${lichess}/api/user/:name`);
    const {told} = challengesUnlisted(silence.request);

    await refuses();

    expect(await silence.secondsUntilLetGo()).toBe(10);
    expect(await told(1)).toEqual([{type: 'notSent', why: 'silent'}]);
  });

  test('should give the look-up ten seconds of its own when Lichess was slow to refuse the challenge', async () => {
    const {asked, refuses} = heldChallenge();
    const silence = silentLichess.at(`${lichess}/api/user/:name`);
    challengesUnlisted(silence.request);
    await asked();
    await silence.passes(8 * millisecondsInSecond);

    await refuses();

    expect(await silence.secondsUntilLetGo()).toBe(10);
  });

  test('should look the name up as it was typed, and not as the player', async () => {
    const lookedUp = refusedAndLookedUp(() => HttpResponse.json({error: 'Not found'}, {status: 404}));

    await challengesUnlisted(undefined, 'iris/mori?').told(1);

    expect(lookedUp).toEqual([{name: 'iris/mori?', authorization: null}]);
  });

  test('should not look up a friend who is on the list', async () => {
    const lookedUp = refusedAndLookedUp(() => HttpResponse.json({error: 'Not found'}, {status: 404}));

    expect(await challenges().told(1)).toEqual([{type: 'notSent', why: 'refused'}]);
    expect(lookedUp).toEqual([]);
  });

  test('should free Lichess’s line for the next request once it is let go while the player is looked up', async () => {
    const lookedUp = refusedAndLookedUp(async () => {
      await delay('infinite');
      return new HttpResponse(null);
    });
    const {request} = steppedLichess();
    const {letsGo} = challenges(request, {isListed: false});
    await vi.waitFor(() => expect(lookedUp).toHaveLength(1));
    const answered: string[] = [];

    letsGo();
    request.lichessRequests.ask(() => asyncSuccess<string, HTTPError>('after it'))
      .onSuccess(answer => answered.push(answer));

    await vi.waitFor(() => expect(answered).toEqual(['after it']));
  });

  test('should tell nothing once it is let go while the player is looked up', async () => {
    const answers: ((answer: Response) => void)[] = [];
    const lookedUp = refusedAndLookedUp(() => new Promise<Response>(resolve => answers.push(resolve)));
    const {request} = steppedLichess();
    const {heard, letsGo} = challenges(request, {isListed: false});
    await vi.waitFor(() => expect(lookedUp).toHaveLength(1));

    letsGo();
    answers.forEach(answer => answer(HttpResponse.json({error: 'Not found'}, {status: 404})));
    await request.lichessRequests.ask(() => asyncSuccess<string, HTTPError>('after it')).value;

    expect(heard).toEqual([]);
  });
});
