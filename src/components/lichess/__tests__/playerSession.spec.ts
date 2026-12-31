import {http, HttpResponse} from 'msw';
import {millisecondsInHour} from 'date-fns/constants';
import {freshBrowser} from '@__test_support/freshBrowser';
import {heldLocks} from '@__test_support/heldLocks';
import {server} from '@__test_support/server';
import {steppedClock} from '@__test_support/steppedClock';
import {tabPlayerSession} from '../__test_support/tabPlayerSession';
import {chatLines} from '../__test_support/chatLines';
import {lichessChat} from '../__test_support/lichessChat';
import {lichessGame} from '../__test_support/lichessGame';
import {followedPlayers} from '../__test_support/followedPlayers';
import {lichessChallenge} from '../__test_support/lichessChallenge';
import {playersAccess} from '../__test_support/playersAccess';
import {sentChallenges} from '../__test_support/sentChallenges';
import type {ChallengeNews, ChallengeStreamNews} from '../challenges';
import {GameNews} from '../followedGame';
import {PlayerSession} from '../playerSession';
import {friendsPermission} from '../signIn';

const lichess = 'https://lichess.test';

const asked = {level: 3, color: 'white'} as const;

const made = {id: 'Xe0KZgVJ', move: {from: 'e2', to: 'e4'}} as const;

describe('starting a game with nobody signed in', () => {
  test('should say nobody is signed in, and not that a sign-in has ended', async () => {
    const session = tabPlayerSession(freshBrowser().tab());

    const started = await session.acts.startsComputerGame(asked).value;

    expect(started.either(() => 'started', why => why)).toBe('signedOut');
  });
});

describe('playing a move with nobody signed in', () => {
  test('should say nobody is signed in, and not that a sign-in has ended', async () => {
    const session = tabPlayerSession(freshBrowser().tab());

    const played = await session.acts.playsMove(made).value;

    expect(played.either(() => 'played', why => why)).toBe('signedOut');
  });
});

describe('opening a tab after the sign-in kept for it has run out', () => {
  test('should have nobody signed in from the start', async () => {
    const browser = freshBrowser();
    const time = steppedClock().clock;
    await playersAccess.ranOutSinceLastVisit({browser, now: time.now});

    expect(tabPlayerSession(browser.tab(), time).state()).toEqual({type: 'signedOut'});
  });
});

describe('saying a line in a game', () => {
  const line = {id: 'Xe0KZgVJ', words: 'good luck'};

  test('should say nobody is signed in when nobody is', async () => {
    const said = await tabPlayerSession(freshBrowser().tab()).acts.saysInGame(line).value;

    expect(said.either(() => 'said', why => why)).toBe('signedOut');
  });

  test('should sign the player out when Lichess no longer takes the sign-in', async () => {
    const browser = freshBrowser();
    playersAccess.keptByAnotherTab({browser}, 'Ryan_D', 'lio_old');
    const session = tabPlayerSession(browser.tab());
    server.use(http.post(`${lichess}/api/board/game/:id/chat`, () => new HttpResponse(null, {status: 401})));

    const said = await session.acts.saysInGame(line).value;

    expect(said.either(() => 'said', why => why)).toBe('signInEnded');
    expect(session.state().type).toBe('signedOut');
  });
});

describe('signing out while a line is on its way', () => {
  const saysLine = async () => {
    const answers: ((answer: Response) => void)[] = [];
    server.use(http.post(`${lichess}/api/board/game/:id/chat`, () =>
      new Promise<Response>(resolve => answers.push(resolve))));
    playersAccess.taken();
    const browser = freshBrowser();
    playersAccess.keptByAnotherTab({browser}, 'Ryan_D', 'lio_old');
    const session = tabPlayerSession(browser.tab());
    const told: string[] = [];
    session.subscribe(() => undefined);
    session.onSignInEnded(() => told.push('ended'));
    const said = session.acts.saysInGame({id: 'Xe0KZgVJ', words: 'good luck'}).value;
    await vi.waitFor(() => expect(answers).toHaveLength(1));
    const isRefused = async () => {
      answers.forEach(hear => hear(new HttpResponse(null, {status: 401})));
      return (await said).either(() => 'said', why => why);
    };
    return {browser, session, told, isRefused};
  };

  test('should not be told as a sign-in that ended, when Lichess refuses the line after another tab saved something', async () => {
    const {browser, session, told, isRefused} = await saysLine();
    session.signsOut();
    browser.tab().localStorage.setItem('kept-elsewhere', 'a game');
    await vi.waitFor(() => expect(session.state()).toEqual({type: 'signedOut'}));

    expect(await isRefused()).toBe('signInEnded');

    expect(told).toEqual([]);
  });

  test('should not be told as a sign-in that ended, when the player signed out in another tab', async () => {
    const {browser, session, told, isRefused} = await saysLine();
    tabPlayerSession(browser.tab()).signsOut();
    await vi.waitFor(() => expect(session.state()).toEqual({type: 'signedOut'}));

    expect(await isRefused()).toBe('signInEnded');

    expect(told).toEqual([]);
  });

  test('should not be told as a sign-in that ended, when the line went with a sign-in replaced since', async () => {
    const {browser, session, told, isRefused} = await saysLine();
    playersAccess.keptByAnotherTab({browser}, 'Ryan_D', 'lio_new');
    await vi.waitFor(() => expect(session.state()).toMatchObject({type: 'signedIn', who: {token: 'lio_new'}}));
    session.signsOut();

    expect(await isRefused()).toBe('signInEnded');

    expect(told).toEqual([]);
  });
});

describe('a sign-in that runs out while the page is open', () => {
  const timedBrowser = () => {
    const browser = freshBrowser();
    const {clock, passes} = steppedClock();
    const opensTab = (tab = browser.tab()) => {
      const session = tabPlayerSession(tab, clock);
      const told: string[] = [];
      session.subscribe(() => undefined);
      session.onSignInEnded(() => told.push('ended'));
      return {session, told};
    };
    return {browser, now: clock.now, opensTab, signInRunsOut: () => passes(millisecondsInHour)};
  };

  // a tab hears of a write a moment after it, so a tab opened after this one does not
  const signedInBrowser = async () => {
    const timed = timedBrowser();
    playersAccess.keptByAnotherTab(timed, 'Ryan_D', 'lio_old');
    await Promise.resolve();
    return timed;
  };

  test('should be told once, however often the tab reads what is kept', async () => {
    const {opensTab, signInRunsOut} = await signedInBrowser();
    const {session, told} = opensTab();
    await signInRunsOut();

    session.readsAgain();
    session.readsAgain();

    expect(told).toEqual(['ended']);
    expect(session.state()).toEqual({type: 'signedOut'});
  });

  test('should be told in this tab when another tab was first to find it', async () => {
    const {opensTab, signInRunsOut} = await signedInBrowser();
    const {session, told} = opensTab();
    const another = opensTab();
    await signInRunsOut();

    another.session.readsAgain();

    await vi.waitFor(() => expect(session.state()).toEqual({type: 'signedOut'}));
    expect(told).toEqual(['ended']);
  });

  test('should not be told when the player had signed out in another tab in time', async () => {
    const {opensTab, signInRunsOut} = await signedInBrowser();
    const {session, told} = opensTab();
    playersAccess.taken();

    opensTab().session.signsOut();

    await vi.waitFor(() => expect(session.state()).toEqual({type: 'signedOut'}));
    await signInRunsOut();
    session.readsAgain();
    expect(told).toEqual([]);
  });

  test('should not be told of an older one while the one the tab holds is in time', async () => {
    const timed = await signedInBrowser();
    const {session, told} = timed.opensTab();
    await playersAccess.ranOutSinceLastVisit(timed);

    await vi.waitFor(() => expect(session.state()).toEqual({type: 'signedOut'}));
    expect(told).toEqual([]);
  });

  test('should give way to the one another tab has kept since, and not be told', async () => {
    const timed = await signedInBrowser();
    const {session, told} = timed.opensTab();
    await timed.signInRunsOut();
    playersAccess.keptByAnotherTab(timed, 'Ryan_D', 'lio_new');

    session.readsAgain();

    expect(session.state()).toMatchObject({type: 'signedIn', who: {token: 'lio_new'}});
    expect(told).toEqual([]);
  });

  test('should give way to the one kept for every tab, when it was kept for this tab alone', async () => {
    const timed = timedBrowser();
    const tab = timed.browser.tab();
    playersAccess.keptForOneTab(tab, 'lio_tab', timed.now);
    const {session, told} = timed.opensTab(tab);
    await timed.signInRunsOut();
    playersAccess.keptByAnotherTab(timed, 'Ryan_D', 'lio_new');

    session.readsAgain();

    expect(session.state()).toMatchObject({type: 'signedIn', who: {token: 'lio_new'}});
    expect(told).toEqual([]);
  });

  test('should not be told again after the tab has said Lichess no longer takes the one it held', async () => {
    const timed = timedBrowser();
    await playersAccess.ranOutSinceLastVisit(timed);
    const tab = timed.browser.tab();
    playersAccess.keptForOneTab(tab, 'lio_tab', timed.now);
    const {session, told} = timed.opensTab(tab);
    server.use(http.get(`${lichess}/api/account/playing`, () => new HttpResponse(null, {status: 401})));
    await session.acts.listsGames(new AbortController().signal).value;

    session.readsAgain();

    expect(told).toEqual(['ended']);
  });

  const comesBackFrom = async (session: PlayerSession, whileAway: () => Promise<void> = () => Promise.resolve()) => {
    const address = await session.leaves({from: '/games', keep: true}).value;
    const state = address.either(to => new URL(to).searchParams.get('state'), why => why);
    await whileAway();
    const back = await session.comesBack(`?code=given&state=${state}`).map(({signIn}) => signIn.value).orNull();
    return back?.either(({name}) => name, ({why}) => why);
  };

  const refusesAccess = () => server.use(http.post(`${lichess}/api/token`, () => new HttpResponse(null, {status: 400})));

  test('should let an approval on its way sign the player in again', async () => {
    const {opensTab, signInRunsOut} = await signedInBrowser();
    server.use(
      http.post(`${lichess}/api/token`, () =>
        HttpResponse.json({token_type: 'Bearer', access_token: 'lio_given', expires_in: 3600})),
      http.get(`${lichess}/api/account`, () => HttpResponse.json({username: 'Ryan_D'}))
    );
    const {session, told} = opensTab();

    expect(await comesBackFrom(session, signInRunsOut)).toBe('Ryan_D');

    expect(session.state()).toMatchObject({type: 'signedIn', who: {token: 'lio_given'}});
    expect(told).toEqual([]);
  });

  test('should be told once an approval on its way has failed', async () => {
    refusesAccess();
    const {opensTab, signInRunsOut} = await signedInBrowser();
    const {session, told} = opensTab();

    expect(await comesBackFrom(session, signInRunsOut)).toBe('refused');

    expect(session.state()).toEqual({type: 'signedOut'});
    expect(told).toEqual(['ended']);
  });

  test('should not be told again when an approval fails after the tab has said it', async () => {
    refusesAccess();
    const {opensTab, signInRunsOut} = await signedInBrowser();
    const {session, told} = opensTab();

    await comesBackFrom(session, async () => {
      await signInRunsOut();
      session.readsAgain();
    });

    expect(told).toEqual(['ended']);
  });

  test('should not be told again when signing in after it fails', async () => {
    refusesAccess();
    const {opensTab, signInRunsOut} = await signedInBrowser();
    const {session, told} = opensTab();
    await signInRunsOut();
    session.readsAgain();

    expect(await comesBackFrom(session)).toBe('refused');

    expect(told).toEqual(['ended']);
  });
});

describe('listing games when Lichess refuses a sign-in and another tab has signed in since', () => {
  const listedAfterSigningInAs = async (name: string) => {
    const browser = freshBrowser();
    playersAccess.keptByAnotherTab({browser}, 'Ryan_D', 'lio_old');
    const session = tabPlayerSession(browser.tab());
    playersAccess.keptByAnotherTab({browser}, name, 'lio_new');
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
    const listed = await session.acts.listsGames(new AbortController().signal).value;
    return {sent, answer: listed.either(() => 'listed', why => why)};
  };

  test('should ask again with the new sign-in of the same player', async () => {
    expect(await listedAfterSigningInAs('Ryan_D')).toEqual({sent: ['Bearer lio_old', 'Bearer lio_new'], answer: 'listed'});
  });

  test('should not ask for another player’s games', async () => {
    expect(await listedAfterSigningInAs('Grace')).toEqual({sent: ['Bearer lio_old'], answer: 'signInEnded'});
  });
});

describe('listing games when Lichess refuses a sign-in and the newer one another tab kept', () => {
  test('should tell the player once that their sign-in ended', async () => {
    const browser = freshBrowser();
    playersAccess.keptByAnotherTab({browser}, 'Ryan_D', 'lio_old');
    const session = tabPlayerSession(browser.tab());
    const told: string[] = [];
    session.onSignInEnded(() => told.push('ended'));
    playersAccess.keptByAnotherTab({browser}, 'Ryan_D', 'lio_new');
    server.use(http.get(`${lichess}/api/account/playing`, () => new HttpResponse(null, {status: 401})));

    const listed = await session.acts.listsGames(new AbortController().signal).value;

    expect(listed.either(() => 'listed', why => why)).toBe('signInEnded');
    expect(told).toEqual(['ended']);
  });
});

const both = ['board:play', 'follow:read'];

const answersNewSignIn = (answer: () => Response) => ({request}: {readonly request: Request}): Response =>
  request.headers.get('authorization') === 'Bearer lio_new' ? answer() : new HttpResponse(null, {status: 401});

const signedInAgainElsewhere = () => {
  const browser = freshBrowser();
  playersAccess.keptByAnotherTab({browser}, 'Ryan_D', 'lio_old', both);
  const session = tabPlayerSession(browser.tab());
  playersAccess.keptByAnotherTab({browser}, 'Ryan_D', 'lio_new', both);
  return session;
};

describe('asking about friends when Lichess refuses a sign-in and another tab has kept a newer one', () => {
  test('should list who the player follows', async () => {
    server.use(http.get(`${lichess}/api/rel/following`, answersNewSignIn(() =>
      followedPlayers.linesOf([followedPlayers.someone('marco_egret', 1611)]))));

    const listed = await signedInAgainElsewhere().acts.listsFriends(new AbortController().signal).value;

    expect(listed.either(({friends}) => friends.map(({name}) => name), why => why)).toEqual(['marco_egret']);
  });

  test('should say when the two last played', async () => {
    server.use(http.get(`${lichess}/api/games/user/:name`, answersNewSignIn(() =>
      followedPlayers.linesOf([{id: 'iet0Heir', lastMoveAt: 1700000000000}]))));

    const played = await signedInAgainElsewhere()
      .acts.lastPlayedWith('marco_egret', new AbortController().signal).value;

    expect(played.either(at => at.orElse(0), why => why)).toBe(1700000000000);
  });
});

describe('challenging a friend', () => {
  const challengesIn = (browser = freshBrowser()) => {
    const session = tabPlayerSession(browser.tab());
    session.subscribe(() => undefined);
    const heard: ChallengeNews[] = [];
    const letsGo = session.acts.challengesFriend(
      {friend: 'iris_mori', isListed: true, color: 'white'}, news => void heard.push(news)
    );
    const told = (count: number): Promise<readonly ChallengeNews[]> => vi.waitFor(() => {
      expect(heard).toHaveLength(count);
      return heard;
    });
    return {session, letsGo, told};
  };

  const isWaiting = async () => {
    const browser = freshBrowser();
    playersAccess.keptByAnotherTab({browser}, 'Ryan_D', 'lio_old');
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
    playersAccess.keptByAnotherTab({browser}, 'Ryan_D', 'lio_old');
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
    playersAccess.keptByAnotherTab({browser}, 'Ryan_D', 'lio_old');
    server.use(http.post(`${lichess}/api/challenge/:name`, () => new HttpResponse(null, {status: 401})));

    const {session, told} = challengesIn(browser);

    expect(await told(1)).toEqual([{type: 'notSent', why: 'signInEnded'}]);
    expect(session.state()).toEqual({type: 'signedOut'});
  });

  test('should be let go when the player signs out', async () => {
    const {session, body} = await isWaiting();
    playersAccess.taken();

    session.signsOut();

    await vi.waitFor(() => expect(body.isLetGo()).toBe(true));
  });

  test('should be let go when another tab signs in as somebody else', async () => {
    const {browser, body} = await isWaiting();

    playersAccess.keptByAnotherTab({browser}, 'Grace', 'lio_new');

    await vi.waitFor(() => expect(body.isLetGo()).toBe(true));
  });

  test('should go on waiting when another tab signs in again as the player', async () => {
    const {browser, body, told} = await isWaiting();
    playersAccess.keptByAnotherTab({browser}, 'Ryan_D', 'lio_new');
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

describe('the chat of a game against a person', () => {
  const opens = async (...accounts: readonly (() => Response)[]) => {
    const asked: (string | null)[] = [];
    server.use(http.get(`${lichess}/api/account`, ({request}) => {
      asked.push(request.headers.get('authorization'));
      return accounts[Math.min(asked.length, accounts.length) - 1]();
    }));
    const chat = lichessChat.askedAt(lichess);
    const streams = lichessGame.streamsAt(lichess);
    const browser = freshBrowser();
    playersAccess.keptByAnotherTab({browser}, 'Ryan_D', 'lio_old');
    const news: GameNews[] = [];
    const told = (heard: GameNews): void => void news.push(heard);
    const opensInTab = async (time: number) => {
      const leaves = tabPlayerSession(browser.tab()).acts.followsGame({id: 'Xe0KZgVJ', shown: () => []}, told);
      onTestFinished(leaves);
      const stream = await streams.opens(time);
      stream.sends(lichessGame.full('', {opponent: lichessGame.person}));
      return {leaves, stream};
    };
    const {leaves, stream} = await opensInTab(1);
    await vi.waitFor(() => expect(asked).toHaveLength(1));
    return {asked, chat, stream, news, leaves, opensInLaterTab: () => opensInTab(2)};
  };

  const hearsLineAndMove = async ({stream, news}: Awaited<ReturnType<typeof opens>>): Promise<void> => {
    stream.sends(lichessChat.said('iris_mori', 'hi'));
    stream.sends(lichessGame.state('e2e4'));
    await vi.waitFor(() => expect(news.filter(({type}) => type === 'position')).toHaveLength(2));
  };

  test('should be read as the player', async () => {
    const {chat, news} = await opens(() => HttpResponse.json({username: 'Ryan_D'}));

    await chat.answers(1, [lichessChat.line('iris_mori', 'hi')]);

    await vi.waitFor(() => expect(news).toContainEqual({type: 'chat', lines: [chatLines.said('opponent', 'hi')]}));
    expect(chat.tokens).toEqual(['Bearer lio_old']);
  });

  test('should not be asked for on a child’s account', async () => {
    const opened = await opens(() => HttpResponse.json({username: 'Ryan_D', kid: true}));

    await hearsLineAndMove(opened);

    expect(opened.chat.tokens).toEqual([]);
    expect(opened.news.map(({type}) => type)).not.toContain('chat');
    expect(opened.news.map(({type}) => type)).not.toContain('chatAskedFor');
  });

  test('should not be asked for while Lichess has not said whether the account is a child’s', async () => {
    const opened = await opens(() => HttpResponse.error());

    await hearsLineAndMove(opened);

    await vi.waitFor(() => expect(opened.asked).toHaveLength(2));
    expect(opened.chat.tokens).toEqual([]);
  });

  test('should be asked for at the next line, once Lichess says the account is not a child’s', async () => {
    const opened = await opens(() => HttpResponse.error(), () => HttpResponse.json({username: 'Ryan_D'}));

    await hearsLineAndMove(opened);

    await vi.waitFor(() => expect(opened.chat.tokens).toHaveLength(1));
  });

  test('should be asked for again without asking whose account it is again', async () => {
    const opened = await opens(() => HttpResponse.json({username: 'Ryan_D'}));
    await opened.chat.goesSilent(1);
    await vi.waitFor(() => expect(opened.news).toContainEqual({type: 'chat', lines: [], missing: 'silent'}));

    await hearsLineAndMove(opened);

    await vi.waitFor(() => expect(opened.chat.tokens).toHaveLength(2));
    expect(opened.asked).toEqual(['Bearer lio_old']);
  });

  test('should be asked for in a tab opened later without asking whose account it is again', async () => {
    const opened = await opens(() => HttpResponse.json({username: 'Ryan_D'}));
    await opened.chat.answers(1, []);
    opened.leaves();

    await opened.opensInLaterTab();

    await vi.waitFor(() => expect(opened.chat.tokens).toHaveLength(2));
    expect(opened.asked).toEqual(['Bearer lio_old']);
  });

  test('should say why earlier lines may be missing when whose account it is cannot be read', async () => {
    const {news} = await opens(() => HttpResponse.json({username: 'Ryan_D', kid: 'perhaps'}));

    await vi.waitFor(() => expect(news).toContainEqual({type: 'chat', lines: [], missing: 'unreadable'}));
  });

  test('should tell a line as it arrives, saying why earlier ones may be missing, while Lichess has not said whose account it is', async () => {
    const opened = await opens(() => HttpResponse.error());

    await hearsLineAndMove(opened);

    await vi.waitFor(() => expect(opened.news)
      .toContainEqual({type: 'chat', lines: [chatLines.said('opponent', 'hi')], missing: 'silent'}));
  });
});

describe('the chat of a game another tab follows', () => {
  const waitsItsTurn = (account: () => Response | Promise<Response> = () => HttpResponse.json({username: 'Ryan_D'})) => {
    server.use(http.get(`${lichess}/api/account`, account));
    const chat = lichessChat.askedAt(lichess);
    const browser = freshBrowser();
    playersAccess.keptByAnotherTab({browser}, 'Ryan_D', 'lio_old');
    const news: GameNews[] = [];
    const session = tabPlayerSession({...browser.tab(), navigator: {locks: heldLocks().locks}});
    const tell = (heard: GameNews): void => void news.push(heard);
    const stopsFollowing = session.acts.followsGame({id: 'Xe0KZgVJ', shown: () => []}, tell);
    const stopsReading = session.acts.readsWaitingChat({id: 'Xe0KZgVJ', opponent: 'iris_mori'}, tell);
    const stops = (): void => {
      stopsReading();
      stopsFollowing();
    };
    onTestFinished(stops);
    return {chat, news, stops, session};
  };

  const asksForFriendsLast = async (session: PlayerSession): Promise<void> => {
    server.use(http.get(`${lichess}/api/rel/following`, () => followedPlayers.linesOf([])));
    await session.acts.listsFriends(new AbortController().signal).value;
  };

  test('should be told once, as it was when the tab opened', async () => {
    const {chat, news} = waitsItsTurn();

    await chat.answers(1, [lichessChat.line('iris_mori', 'hi')]);

    await vi.waitFor(() => expect(news.filter(({type}) => type === 'chat'))
      .toEqual([{type: 'chat', lines: [chatLines.said('opponent', 'hi')]}]));
  });

  test('should not be said to be asked for once the player has left the game', async () => {
    const answers: ((answer: Response) => void)[] = [];
    const {chat, news, stops, session} = waitsItsTurn(() =>
      new Promise<Response>(resolve => answers.push(resolve)));
    await vi.waitFor(() => expect(answers).toHaveLength(1));
    stops();

    answers.forEach(answer => answer(HttpResponse.json({username: 'Ryan_D'})));

    await asksForFriendsLast(session);
    expect(news.map(({type}) => type)).not.toContain('chatAskedFor');
    expect(chat.tokens).toEqual([]);
  });

  test('should not be said to be withheld once the player has left the game', async () => {
    const answers: ((answer: Response) => void)[] = [];
    const {news, stops, session} = waitsItsTurn(() => new Promise<Response>(resolve => answers.push(resolve)));
    await vi.waitFor(() => expect(answers).toHaveLength(1));
    stops();

    answers.forEach(answer => answer(HttpResponse.json({username: 'Ryan_D', kid: true})));

    await asksForFriendsLast(session);
    expect(news.map(({type}) => type)).not.toContain('chatWithheld');
  });

  test('should not be told once the player has left the game', async () => {
    const {chat, news, stops, session} = waitsItsTurn();
    await vi.waitFor(() => expect(chat.tokens).toHaveLength(1));
    stops();

    await chat.answers(1, [lichessChat.line('iris_mori', 'hi')]);

    await asksForFriendsLast(session);
    expect(news.map(({type}) => type)).not.toContain('chat');
  });
});

describe('hearing challenges', () => {
  const hearsAfterSigningInElsewhereAs = (name: string) => {
    const browser = freshBrowser();
    playersAccess.keptByAnotherTab({browser}, 'Ryan_D', 'lio_old');
    const session = tabPlayerSession(browser.tab());
    playersAccess.keptByAnotherTab({browser}, name, 'lio_new');
    const streams = sentChallenges.streamsAt(lichess);
    sentChallenges.refuses(lichess, 'lio_old');
    const heard: ChallengeStreamNews[] = [];
    onTestFinished(session.acts.hearsChallenges(news => void heard.push(news)));
    return {session, streams, heard};
  };

  test('should go on with the new sign-in when another tab signed in again as the player', async () => {
    const {streams, heard} = hearsAfterSigningInElsewhereAs('Ryan_D');

    (await streams.opens(1)).sends(sentChallenges.waiting());

    await vi.waitFor(() => expect(heard.map(({type}) => type)).toEqual(['heardIn', 'challengesListed']));
    expect(streams.tokens).toEqual(['Bearer lio_new']);
  });

  test('should end, and hear nobody else’s, when another tab signed in as somebody else', async () => {
    const {streams, heard} = hearsAfterSigningInElsewhereAs('Grace');

    await vi.waitFor(() => expect(heard.map(({type}) => type)).toEqual(['heardIn', 'signInEnded']));
    expect(streams.timesOpened()).toBe(0);
  });

  test('should hear nothing with nobody signed in', () => {
    const heard: ChallengeStreamNews[] = [];

    tabPlayerSession(freshBrowser().tab()).acts.hearsChallenges(news => void heard.push(news))();

    expect(heard).toEqual([]);
  });
});

describe('coming back from Lichess', () => {
  const comesBack = async (browser = freshBrowser()) => {
    const answers: ((answer: Response) => void)[] = [];
    server.use(
      http.post(`${lichess}/api/token`, () => new Promise<Response>(resolve => answers.push(resolve))),
      http.get(`${lichess}/api/account`, () => HttpResponse.json({username: 'Ryan_D'}))
    );
    const tab = browser.tab();
    const address = await tabPlayerSession(tab).leaves({from: '/games', keep: true}).value;
    const state = address.either(to => new URL(to).searchParams.get('state'), why => why);
    const search = `?code=given&state=${state}`;
    const session = tabPlayerSession(tab);
    const back = session.comesBack(search).map(({signIn}) => signIn.value).orNull();
    await vi.waitFor(() => expect(answers).toHaveLength(1));
    const answered = async (answer: Response) => {
      answers.forEach(hear => hear(answer));
      return (await back)?.either(({name}) => name, failure => failure);
    };
    return {
      browser, session, search,
      approves: () => answered(HttpResponse.json({token_type: 'Bearer', access_token: 'lio_given', expires_in: 3600})),
      isBusy: () => answered(new HttpResponse(null, {status: 429}))
    };
  };

  const comesBackToApprove = () => {
    const browser = freshBrowser();
    playersAccess.keptByAnotherTab({browser}, 'Ryan_D', 'lio_old');
    return comesBack(browser);
  };

  test('should take back the access Lichess gives after the player signed out', async () => {
    const {session, approves} = await comesBack();
    const taken = playersAccess.taken();
    session.signsOut();

    expect(await approves()).toEqual({type: 'signIn', why: 'signedOutMeanwhile'});

    await vi.waitFor(() => expect(taken).toEqual(['Bearer lio_given']));
    expect(session.state()).toEqual({type: 'signedOut'});
  });

  test('should sign the player in when another tab signed in after they signed out', async () => {
    const {browser, session, approves} = await comesBack();
    playersAccess.taken();
    session.signsOut();
    playersAccess.keptByAnotherTab({browser}, 'Ryan_D', 'lio_new');

    expect(await approves()).toBe('Ryan_D');

    expect(session.state()).toMatchObject({type: 'signedIn', who: {token: 'lio_given'}});
  });

  test('should say the player signed out when another tab did before Lichess was too busy to answer', async () => {
    const {browser, isBusy} = await comesBackToApprove();
    browser.tab().localStorage.removeItem('lichess-sign-in');

    expect(await isBusy()).toEqual({type: 'approval', why: 'signedOutMeanwhile'});
  });

  test('should not be approving for a player another tab signs in meanwhile', async () => {
    const {browser, session} = await comesBackToApprove();
    session.subscribe(() => undefined);

    playersAccess.keptByAnotherTab({browser}, 'Grace', 'lio_new', both);

    await vi.waitFor(() => expect(friendsPermission.heldIn(session.state(), 'follow:read')).toBe('given'));
  });

  test('should take an answer once', async () => {
    const {session, search} = await comesBack();

    expect(session.comesBack(search).orNull()).toBeNull();
  });
});
