import {http, HttpResponse} from 'msw';
import {freshBrowser} from '@__test_support/freshBrowser';
import {server} from '@__test_support/server';
import {followedPlayers} from '../__test_support/followedPlayers';
import {lichessChallenge} from '../__test_support/lichessChallenge';
import {signIn as seat} from '../__test_support/signIn';
import type {ChallengeNews} from '../challenge';
import {PlayerSignIn, playerSignIn} from '../playerSignIn';

const lichess = 'https://lichess.test';

const asked = {lichess, level: 3, color: 'white'} as const;

const made = {lichess, id: 'Xe0KZgVJ', move: {from: 'e2', to: 'e4'}} as const;

describe('starting a game with nobody signed in', () => {
  test('should say nobody is signed in, and not that a sign-in has ended', async () => {
    const signIn = playerSignIn(freshBrowser().tab());

    const started = await signIn.startsComputerGame(asked).value;

    expect(started.either(() => 'started', why => why)).toBe('signedOut');
  });
});

describe('playing a move with nobody signed in', () => {
  test('should say nobody is signed in, and not that a sign-in has ended', async () => {
    const signIn = playerSignIn(freshBrowser().tab());

    const played = await signIn.playsMove(made).value;

    expect(played.either(() => 'played', why => why)).toBe('signedOut');
  });
});

describe('listing games when Lichess refuses a sign-in and another tab has signed in since', () => {
  const listedAfterSigningInAs = async (name: string) => {
    const browser = freshBrowser();
    seat.keptByAnotherTab({browser}, 'Ryan_D', 'lio_old');
    const signIn = playerSignIn(browser.tab());
    seat.keptByAnotherTab({browser}, name, 'lio_new');
    const sent: (string | null)[] = [];
    server.use(
      http.get(`${lichess}/api/account/playing`, ({request}) => {
        const authorization = request.headers.get('authorization');
        sent.push(authorization);
        return authorization === 'Bearer lio_new'
          ? HttpResponse.json({nowPlaying: []})
          : new HttpResponse(null, {status: 401});
      }),
      http.get(`${lichess}/api/games/user/:name`, () => new HttpResponse(''))
    );
    const listed = await signIn.listsGames({lichess, leaving: new AbortController().signal}).value;
    return {sent, answer: listed.either(() => 'listed', why => why)};
  };

  test('should ask again with the new sign-in of the same player', async () => {
    expect(await listedAfterSigningInAs('Ryan_D')).toEqual({sent: ['Bearer lio_old', 'Bearer lio_new'], answer: 'listed'});
  });

  test('should not ask for another player’s games', async () => {
    expect(await listedAfterSigningInAs('Grace')).toEqual({sent: ['Bearer lio_old'], answer: 'signInEnded'});
  });
});

const both = ['board:play', 'follow:read'];

const onlyTheNewSignIn = (answer: () => Response) => ({request}: {readonly request: Request}): Response =>
  request.headers.get('authorization') === 'Bearer lio_new' ? answer() : new HttpResponse(null, {status: 401});

const signedInAgainElsewhere = () => {
  const browser = freshBrowser();
  seat.keptByAnotherTab({browser}, 'Ryan_D', 'lio_old', both);
  const signIn = playerSignIn(browser.tab());
  seat.keptByAnotherTab({browser}, 'Ryan_D', 'lio_new', both);
  return signIn;
};

describe('asking about friends when Lichess refuses a sign-in and another tab has kept a newer one', () => {
  test('should list who the player follows', async () => {
    server.use(http.get(`${lichess}/api/rel/following`, onlyTheNewSignIn(() =>
      followedPlayers.linesOf([followedPlayers.someone('marco_egret', 1611)]))));

    const listed = await signedInAgainElsewhere().listsFriends({lichess, leaving: new AbortController().signal}).value;

    expect(listed.either(({friends}) => friends.map(({name}) => name), why => why)).toEqual(['marco_egret']);
  });

  test('should say when the two last played', async () => {
    server.use(http.get(`${lichess}/api/games/user/:name`, onlyTheNewSignIn(() =>
      followedPlayers.linesOf([{id: 'iet0Heir', lastMoveAt: 1700000000000}]))));

    const played = await signedInAgainElsewhere()
      .lastPlayedWith({lichess, friend: 'marco_egret', leaving: new AbortController().signal}).value;

    expect(played.either(at => at.orElse(0), why => why)).toBe(1700000000000);
  });
});

describe('challenging a friend', () => {
  const challengesIn = (browser = freshBrowser()) => {
    const signIn = playerSignIn(browser.tab());
    signIn.subscribe(() => undefined);
    const heard: ChallengeNews[] = [];
    const letsGo = signIn.challengesAFriend(
      {lichess, friend: 'iris_mori', isListed: true, color: 'white'}, news => void heard.push(news)
    );
    const told = (count: number): Promise<readonly ChallengeNews[]> => vi.waitFor(() => {
      expect(heard).toHaveLength(count);
      return heard;
    });
    return {signIn, letsGo, told};
  };

  const isWaiting = async () => {
    const browser = freshBrowser();
    seat.keptByAnotherTab({browser}, 'Ryan_D', 'lio_old');
    const answer = lichessChallenge.answersAt(lichess);
    const challenged = challengesIn(browser);
    const body = await answer();
    body.sends(lichessChallenge.sent);
    await challenged.told(1);
    return {...challenged, browser, body};
  };

  test('should say nobody is signed in when nobody is', async () => {
    expect(await challengesIn().told(1)).toEqual([{type: 'notSent', why: 'signedOut'}]);
  });

  test('should be sent as the player', async () => {
    const browser = freshBrowser();
    seat.keptByAnotherTab({browser}, 'Ryan_D', 'lio_old');
    const sent: (string | null)[] = [];
    server.use(http.post(`${lichess}/api/challenge/:name`, ({request}) => {
      sent.push(request.headers.get('authorization'));
      return HttpResponse.json({error: 'no'}, {status: 400});
    }));

    await challengesIn(browser).told(1);

    expect(sent).toEqual(['Bearer lio_old']);
  });

  test('should sign the player out when Lichess refuses the sign-in', async () => {
    const browser = freshBrowser();
    seat.keptByAnotherTab({browser}, 'Ryan_D', 'lio_old');
    server.use(http.post(`${lichess}/api/challenge/:name`, () => new HttpResponse(null, {status: 401})));

    const {signIn, told} = challengesIn(browser);

    expect(await told(1)).toEqual([{type: 'notSent', why: 'signInEnded'}]);
    expect(signIn.now()).toEqual({type: 'signedOut'});
  });

  test('should be let go when the player signs out', async () => {
    const {signIn, body} = await isWaiting();
    seat.accessTaken();

    signIn.signsOut(lichess);

    await vi.waitFor(() => expect(body.isLetGo()).toBe(true));
  });

  test('should be let go when another tab signs in as somebody else', async () => {
    const {browser, body} = await isWaiting();

    seat.keptByAnotherTab({browser}, 'Grace', 'lio_new');

    await vi.waitFor(() => expect(body.isLetGo()).toBe(true));
  });

  test('should go on waiting when another tab signs in again as the player', async () => {
    const {browser, body, told} = await isWaiting();
    seat.keptByAnotherTab({browser}, 'Ryan_D', 'lio_new');
    await Promise.resolve();

    body.sends({done: 'accepted'});

    expect(await told(2)).toEqual([{type: 'waiting', id: 'Xe0KZgVJ'}, {type: 'accepted', id: 'Xe0KZgVJ'}]);
  });

  test('should be let go when the page asks to', async () => {
    const {letsGo, body} = await isWaiting();

    letsGo();

    await vi.waitFor(() => expect(body.isLetGo()).toBe(true));
  });
});

describe('whether the player’s account is a child’s', () => {
  const keptBeforeItWasAsked = () => {
    const browser = freshBrowser();
    seat.keptByAnotherTab({browser}, 'Ryan_D', 'lio_old');
    return browser;
  };

  const accountIs = (answer: () => Response) => {
    const asked: (string | null)[] = [];
    server.use(http.get(`${lichess}/api/account`, ({request}) => {
      asked.push(request.headers.get('authorization'));
      return answer();
    }));
    return asked;
  };

  const whether = async (signIn: PlayerSignIn): Promise<unknown> =>
    (await signIn.isAChilds(lichess).value).either((answer): unknown => answer, why => why);

  test('should be asked of Lichess for a sign-in kept before it was', async () => {
    accountIs(() => HttpResponse.json({username: 'Ryan_D', kid: true}));

    expect(await whether(playerSignIn(keptBeforeItWasAsked().tab()))).toBe(true);
  });

  test('should be asked once', async () => {
    const asked = accountIs(() => HttpResponse.json({username: 'Ryan_D'}));
    const signIn = playerSignIn(keptBeforeItWasAsked().tab());

    const answers = [await whether(signIn), await whether(signIn)];

    expect({answers, asked}).toEqual({answers: [false, false], asked: ['Bearer lio_old']});
  });

  test('should not be asked again in a tab opened later', async () => {
    const asked = accountIs(() => HttpResponse.json({username: 'Ryan_D', kid: true}));
    const browser = keptBeforeItWasAsked();
    await whether(playerSignIn(browser.tab()));

    expect(await whether(playerSignIn(browser.tab()))).toBe(true);
    expect(asked).toHaveLength(1);
  });

  test('should stay unknown when Lichess does not answer', async () => {
    accountIs(() => HttpResponse.error());

    expect(await whether(playerSignIn(keptBeforeItWasAsked().tab()))).toBe('silent');
  });

  test('should stay unknown when the answer cannot be read', async () => {
    accountIs(() => HttpResponse.json({username: 'Ryan_D', kid: 'perhaps'}));

    expect(await whether(playerSignIn(keptBeforeItWasAsked().tab()))).toBe('unreadable');
  });

  test('should be asked again after Lichess did not answer', async () => {
    accountIs(() => HttpResponse.error());
    const signIn = playerSignIn(keptBeforeItWasAsked().tab());
    await whether(signIn);
    accountIs(() => HttpResponse.json({username: 'Ryan_D', kid: true}));

    expect(await whether(signIn)).toBe(true);
  });
});
