import {waitFor} from '@testing-library/react';
import {http, HttpResponse} from 'msw';
import {Paths} from '@navigation';
import {environment} from '@transport';
import {heldClock} from '@__test_support/heldClock';
import {heldLocks} from '@__test_support/heldLocks';
import {server} from '@__test_support/server';
import {chessBoard} from '../Chess/__test_support/chessBoard';
import {gameChat} from '../Chess/__test_support/gameChat';
import {movesCardFold} from '../Chess/__test_support/movesCardFold';
import {KeptGame, keptGames} from '../Chess/kept';
import {lichessChat} from '../Chess/lichess/__test_support/lichessChat';
import {lichessGame} from '../Chess/lichess/__test_support/lichessGame';
import {signIn} from '../Chess/lichess/__test_support/signIn';

const lichess = environment.lichessDomain;

const board = `${Paths.games}?games-board=Xe0KZgVJ#chess-game`;

type Seated = Parameters<typeof lichessGame.full>[1];

const opensTheGame = async (
  seated: Seated = {}, moves = '', account: () => Response | Promise<Response> = () => HttpResponse.json({username: 'Ryan_D'})
) => {
  const browser = signIn.siteBrowser();
  server.use(http.get(`${lichess}/api/account`, account));
  signIn.keptByAnotherTab({browser}, 'Ryan_D', 'lio_madeUp');
  const chat = lichessChat.askedAt(lichess);
  const streams = lichessGame.streamsAt(lichess);
  signIn.gamesAt(board, signIn.asItIs, browser);
  const stream = await streams.live();
  stream.sends(lichessGame.full(moves, {opponent: lichessGame.person, ...seated}));
  await chessBoard.gameFound();
  return {chat, stream};
};

const line = lichessChat.line;

const heldAccount = () => {
  const answers: ((answer: Response) => void)[] = [];
  return {answers, asked: () => new Promise<Response>(resolve => answers.push(resolve))};
};

describe('reading what is said in a game', () => {
  test('should show what was said before, under who said it', async () => {
    const {chat} = await opensTheGame();

    await chat.answers(1, [line('iris_mori', 'hi'), line('ryan_d', 'good luck')]);

    expect(await gameChat.linesSaid()).toEqual([['iris_mori', 'hi'], ['you', 'good luck']]);
  });

  test('should show a line as it arrives', async () => {
    const {chat, stream} = await opensTheGame();
    await chat.answers(1, [line('iris_mori', 'hi')]);
    await gameChat.says('hi');

    stream.sends(lichessChat.said('iris_mori', 'good luck'));

    await waitFor(async () =>
      expect(await gameChat.linesSaid()).toEqual([['iris_mori', 'hi'], ['iris_mori', 'good luck']]));
  });

  test('should show a line as it arrives before Lichess answers for the earlier ones', async () => {
    const {stream} = await opensTheGame();

    stream.sends(lichessChat.said('iris_mori', 'your move'));

    await waitFor(async () => expect(await gameChat.linesSaid()).toEqual([['iris_mori', 'your move']]));
  });

  test('should keep a line it showed before Lichess answers for the earlier ones, so it is not read out again', async () => {
    const {chat, stream} = await opensTheGame();
    stream.sends(lichessChat.said('iris_mori', 'your move'));
    const shown = await gameChat.says('your move');
    const earlier = [line('iris_mori', 'hi'), line('iris_mori', 'your move')];

    await chat.answers(1, earlier);
    await chat.answers(2, earlier);

    await gameChat.says('hi');
    expect(await gameChat.says('your move')).toBe(shown);
  });

  test('should show a line as it arrives once Lichess did not answer for the earlier ones', async () => {
    const {chat, stream} = await opensTheGame();
    await chat.goesSilent(1);
    await gameChat.says('Lichess did not answer, so earlier lines may be missing.');

    stream.sends(lichessChat.said('iris_mori', 'your move'));

    await waitFor(async () => expect(await gameChat.linesSaid()).toEqual([['iris_mori', 'your move']]));
    expect(await gameChat.says('Lichess did not answer, so earlier lines may be missing.')).toBeVisible();
  });

  test('should say to a screen reader whose chat it is', async () => {
    const {chat} = await opensTheGame();

    await chat.answers(1, []);

    expect(await gameChat.named()).toBe('Chat with iris_mori');
  });

  test('should say when nothing has been said', async () => {
    const {chat} = await opensTheGame();

    await chat.answers(1, []);

    expect(await gameChat.says('Nothing said yet.')).toBeVisible();
  });

  test('should no longer say so once something has', async () => {
    const {chat, stream} = await opensTheGame();
    await chat.answers(1, []);
    await gameChat.says('Nothing said yet.');

    stream.sends(lichessChat.said('iris_mori', 'hi'));

    await gameChat.says('hi');
    expect(await gameChat.saysIfAny('Nothing said yet.')).toBeNull();
  });

  test('should leave out what Lichess itself writes', async () => {
    const {chat} = await opensTheGame();

    await chat.answers(1, [line('lichess', 'White offers draw'), line('iris_mori', 'hi')]);

    expect(await gameChat.linesSaid()).toEqual([['iris_mori', 'hi']]);
  });

  test('should hear an opponent whose name only contains Lichess’s', async () => {
    const {chat} = await opensTheGame({opponent: {id: 'lichess_fan', name: 'lichess_fan'}});

    await chat.answers(1, [line('lichess_fan', 'hi')]);

    expect(await gameChat.linesSaid()).toEqual([['lichess_fan', 'hi']]);
  });

  test('should show the chat of a finished game', async () => {
    const {chat} = await opensTheGame({status: 'resign', winner: 'black'}, 'e2e4');

    await chat.answers(1, [line('iris_mori', 'good game')]);

    expect(await gameChat.linesSaid()).toEqual([['iris_mori', 'good game']]);
  });

  test('should say earlier lines may be missing when Lichess did not answer', async () => {
    const {chat} = await opensTheGame();

    await chat.goesSilent(1);

    expect(await gameChat.says('Lichess did not answer, so earlier lines may be missing.')).toBeVisible();
  });

  test('should say earlier lines may be missing when Lichess is busy', async () => {
    const {chat} = await opensTheGame();

    await chat.refuses(1, 429);

    expect(await gameChat.says('Lichess is busy, so earlier lines may be missing.')).toBeVisible();
  });

  test('should say earlier lines may be missing when Lichess sent something unreadable', async () => {
    const {chat} = await opensTheGame();

    await chat.answersOddly(1);

    expect(await gameChat.says('Lichess sent something unreadable, so earlier lines may be missing.')).toBeVisible();
  });

  test('should be there while Lichess has not yet answered, without saying that nothing was said', async () => {
    await opensTheGame();

    expect(await gameChat.card()).toBeVisible();
    expect(await gameChat.saysIfAny('Nothing said yet.')).toBeNull();
  });

  test('should tell a screen reader when earlier lines may be missing, in a place it already knew', async () => {
    const {chat} = await opensTheGame();
    const known = await gameChat.notices();

    await chat.refuses(1, 429);

    expect(known).toContain(await gameChat.says('Lichess is busy, so earlier lines may be missing.'));
  });

  test('should go when Lichess refuses the sign-in for the chat, and say the sign-in has ended', async () => {
    const {chat} = await opensTheGame();

    await chat.refuses(1, 401);

    expect(await signIn.says('Your Lichess sign-in has ended. Sign in again.')).toBeVisible();
    expect(gameChat.cardIfAny()).toBeNull();
  });

  test('should say the sign-in has ended when Lichess refuses it for the account', async () => {
    const browser = signIn.siteBrowser();
    server.use(http.get(`${lichess}/api/account`, () => new HttpResponse(null, {status: 401})));
    signIn.keptByAnotherTab({browser}, 'Ryan_D', 'lio_madeUp');
    const streams = lichessGame.streamsAt(lichess);
    signIn.gamesAt(board, signIn.asItIs, browser);

    (await streams.live()).sends(lichessGame.full('', {opponent: lichessGame.person}));

    expect(await signIn.says('Your Lichess sign-in has ended. Sign in again.')).toBeVisible();
  });

  test('should send a move while Lichess has not yet answered for the chat, then show what was said', async () => {
    const sending = lichessGame.movesAt(lichess);
    const {chat} = await opensTheGame();
    await waitFor(() => expect(chat.tokens).toHaveLength(1));

    await chessBoard.whitePlays();

    expect(await sending.sentInAll(1)).toEqual(['e2e4']);
    await sending.takes();
    await chat.answers(2, [line('iris_mori', 'hi')]);
    expect(await gameChat.linesSaid()).toEqual([['iris_mori', 'hi']]);
  });

  test('should send a move while Lichess has not yet said whose account it is, then show what was said', async () => {
    const sending = lichessGame.movesAt(lichess);
    const {asked, answers} = heldAccount();
    const {chat} = await opensTheGame({}, '', asked);
    await waitFor(() => expect(answers).toHaveLength(1));

    await chessBoard.whitePlays();

    expect(await sending.sentInAll(1)).toEqual(['e2e4']);
    await sending.takes();
    await waitFor(() => expect(answers).toHaveLength(2));
    answers.forEach(answer => answer(HttpResponse.json({username: 'Ryan_D'})));
    await chat.answers(1, [line('iris_mori', 'hi')]);
    expect(await gameChat.linesSaid()).toEqual([['iris_mori', 'hi']]);
  });

  test('should be what hiding the details hides, with the moves', async () => {
    const {chat} = await opensTheGame();

    await chat.answers(1, []);

    expect(await movesCardFold.panelControlled()).toContainElement(await gameChat.card());
  });

  test('should not say nothing was said when that is not known', async () => {
    const {chat} = await opensTheGame();

    await chat.goesSilent(1);

    await gameChat.says('Lichess did not answer, so earlier lines may be missing.');
    expect(await gameChat.saysIfAny('Nothing said yet.')).toBeNull();
  });
});

describe('reading the chat in a second tab', () => {
  const elsewhere = 'New lines arrive in the other tab where this game is open.';

  const keptGame: KeptGame = {
    id: 'Xe0KZgVJ', type: 'online', opponent: {type: 'person', name: 'iris_mori'}, side: 'white',
    lastPlayed: 1, owner: 'Ryan_D', moves: []
  };

  const opensASecondTab = async (
    account: object = {username: 'Ryan_D'}, kept: readonly KeptGame[] = [keptGame], silences = 0
  ) => {
    const browser = signIn.siteBrowser();
    server.use(
      ...Array.from({length: silences}, () =>
        http.get(`${lichess}/api/account`, () => HttpResponse.error(), {once: true})),
      http.get(`${lichess}/api/account`, () => HttpResponse.json(account))
    );
    signIn.keptByAnotherTab({browser}, 'Ryan_D', 'lio_madeUp');
    kept.forEach(game => keptGames.writeTo(browser.tab(), game));
    const chat = lichessChat.askedAt(lichess);
    const streams = lichessGame.streamsAt(lichess);
    const {locks, letGo} = heldLocks();
    signIn.gamesAt(board, page => ({...page, navigator: {locks}}), browser);
    await chessBoard.clubFound();
    return {chat, streams, letGo, browser};
  };

  test('should show what was said before it opened', async () => {
    const {chat} = await opensASecondTab();

    await chat.answers(1, [line('iris_mori', 'hi')]);

    expect(await gameChat.linesSaid()).toEqual([['iris_mori', 'hi']]);
  });

  test('should show what was said before it opened once the other tab keeps the game', async () => {
    const {chat, browser} = await opensASecondTab({username: 'Ryan_D'}, []);

    keptGames.writeTo(browser.tab(), keptGame);
    await chessBoard.gameFound();

    await chat.answers(1, [line('iris_mori', 'hi')]);
    expect(await gameChat.linesSaid()).toEqual([['iris_mori', 'hi']]);
  });

  test('should go when Lichess refuses the sign-in for the chat, and say the sign-in has ended', async () => {
    const {chat} = await opensASecondTab();

    await chat.refuses(1, 401);

    expect(await signIn.says('Your Lichess sign-in has ended. Sign in again.')).toBeVisible();
    expect(gameChat.cardIfAny()).toBeNull();
  });

  test('should say where new lines arrive', async () => {
    const {chat} = await opensASecondTab();

    await chat.answers(1, []);

    expect(await gameChat.says(elsewhere)).toBeVisible();
  });

  test('should tell a screen reader where new lines arrive', async () => {
    const {chat} = await opensASecondTab();

    await chat.answers(1, []);

    const notices = await gameChat.notices();

    expect(notices.map(notice => notice.textContent)).toContain(elsewhere);
  });

  test('should say earlier lines may be missing when Lichess did not answer', async () => {
    const {chat} = await opensASecondTab();

    await chat.goesSilent(1);

    expect(await gameChat.says('Lichess did not answer, so earlier lines may be missing.')).toBeVisible();
  });

  test('should keep the new lines when what was asked before the other tab closed answers late', async () => {
    const {chat, streams, letGo} = await opensASecondTab();
    await waitFor(() => expect(chat.tokens).toHaveLength(1));
    letGo();
    (await streams.live()).sends(lichessGame.full('', {opponent: lichessGame.person}));
    await chat.answers(2, [line('iris_mori', 'hi'), line('iris_mori', 'good luck')]);
    await gameChat.says('good luck');

    await chat.answers(1, [line('iris_mori', 'hi')]);

    await gameChat.says('hi');
    expect(await gameChat.linesSaid()).toEqual([['iris_mori', 'hi'], ['iris_mori', 'good luck']]);
  });

  test('should have no field, since a line would show only in the other tab', async () => {
    const {chat} = await opensASecondTab();

    await chat.answers(1, [line('iris_mori', 'hi')]);

    await gameChat.says('hi');
    expect(await gameChat.fieldIfAny()).toBeNull();
  });

  test('should have the field once the other tab is closed, and leave the player where they are', async () => {
    const {chat, letGo} = await opensASecondTab();
    await chat.answers(1, [line('iris_mori', 'hi')]);
    await gameChat.goesToTheLog();

    letGo();

    await gameChat.field();
    expect(await gameChat.log()).toHaveFocus();
  });

  test('should show new lines once the other tab is closed', async () => {
    const {chat, streams, letGo} = await opensASecondTab();
    await chat.answers(1, [line('iris_mori', 'hi')]);
    await gameChat.says('hi');
    letGo();
    (await streams.live()).sends(lichessGame.full('', {opponent: lichessGame.person}));

    await chat.answers(2, [line('iris_mori', 'hi'), line('iris_mori', 'good luck')]);

    await gameChat.says('good luck');
    expect(await gameChat.saysIfAny(elsewhere)).toBeNull();
  });

  const takesOver = async (opened: Awaited<ReturnType<typeof opensASecondTab>>): Promise<void> => {
    opened.letGo();
    (await opened.streams.live()).sends(lichessGame.full('', {opponent: lichessGame.person}));
    await waitFor(() => expect(opened.chat.tokens).toHaveLength(2));
  };

  const takesOverAChat = async () => {
    const opened = await opensASecondTab();
    await opened.chat.answers(1, [line('iris_mori', 'hi')]);
    await gameChat.says('hi');
    await takesOver(opened);
    return opened;
  };

  test('should have Send wait as soon as the other tab is closed, since what was said there is not read yet', async () => {
    const {chat, letGo} = await opensASecondTab();
    await chat.answers(1, [line('iris_mori', 'hi')]);
    await gameChat.says('hi');

    letGo();

    await waitFor(async () => expect(await gameChat.send()).toHaveAttribute('aria-disabled', 'true'));
  });

  test('should have Send wait while the chat is read again once the other tab is closed', async () => {
    const opened = await takesOverAChat();

    await waitFor(async () => expect(await gameChat.send()).toHaveAttribute('aria-disabled', 'true'));
    await opened.chat.answers(2, [line('iris_mori', 'hi')]);
    await waitFor(async () => expect(await gameChat.send()).toHaveAttribute('aria-disabled', 'false'));
  });

  test('should have Send back when Lichess does not answer once the other tab is closed', async () => {
    const opened = await takesOverAChat();
    await waitFor(async () => expect(await gameChat.send()).toHaveAttribute('aria-disabled', 'true'));

    await opened.chat.goesSilent(2);

    await waitFor(async () => expect(await gameChat.send()).toHaveAttribute('aria-disabled', 'false'));
  });

  test('should say the sign-in has ended when Lichess refuses it once the other tab is closed', async () => {
    const opened = await takesOverAChat();

    await opened.chat.refuses(2, 401);

    expect(await signIn.says('Your Lichess sign-in has ended. Sign in again.')).toBeVisible();
    expect(gameChat.cardIfAny()).toBeNull();
  });

  test('should keep the words typed when the chat read again holds a line the player said in the other tab', async () => {
    const saying = lichessGame.linesAt(lichess);
    const opened = await takesOverAChat();
    await gameChat.types('good luck');
    await gameChat.pressesEnter();

    await opened.chat.answers(2, [line('iris_mori', 'hi'), line('Ryan_D', 'said in the other tab')]);

    await gameChat.says('said in the other tab');
    expect(await gameChat.field()).toHaveValue('good luck');
    await waitFor(async () => expect(await gameChat.send()).toHaveAttribute('aria-disabled', 'false'));
    await gameChat.pressesEnter();
    expect(await saying.sentInAll(1)).toEqual(['good luck']);
  });

  test('should go on saying nothing was said while the chat is read again, so it is not read out again', async () => {
    const opened = await opensASecondTab();
    await opened.chat.answers(1, []);
    const shown = await gameChat.says('Nothing said yet.');

    await takesOver(opened);

    await waitFor(async () => expect(await gameChat.send()).toHaveAttribute('aria-disabled', 'true'));
    expect(await gameChat.saysIfAny('Nothing said yet.')).toBe(shown);
  });

  test('should have no chat once Lichess says the account is a child’s, when it did not answer before', async () => {
    const opened = await opensASecondTab({username: 'Ryan_D', kid: true}, [keptGame], 1);
    await gameChat.says('Lichess did not answer, so earlier lines may be missing.');

    opened.letGo();
    (await opened.streams.live()).sends(lichessGame.full('', {opponent: lichessGame.person}));

    await waitFor(() => expect(gameChat.cardIfAny()).toBeNull());
    expect(opened.chat.tokens).toEqual([]);
  });

  test('should keep what it showed when Lichess does not answer once the other tab is closed', async () => {
    const {chat, streams, letGo} = await opensASecondTab();
    await chat.answers(1, [line('iris_mori', 'hi')]);
    await gameChat.says('hi');
    letGo();
    (await streams.live()).sends(lichessGame.full('', {opponent: lichessGame.person}));

    await chat.goesSilent(2);

    expect(await gameChat.says('Lichess did not answer, so earlier lines may be missing.')).toBeVisible();
    expect(await gameChat.linesSaid()).toEqual([['iris_mori', 'hi']]);
  });
});

describe('a game with no chat to read', () => {
  const hearsALineAndAMove = async ({stream}: Pick<Awaited<ReturnType<typeof opensTheGame>>, 'stream'>) => {
    stream.sends(lichessChat.said('iris_mori', 'hi'));
    stream.sends(lichessGame.state('e2e4'));
    await waitFor(async () => expect(await chessBoard.nameOf('e4')).toBe('e4, white pawn'));
  };

  test('should have no chat against the computer', async () => {
    const {chat, stream} = await opensTheGame({opponent: {aiLevel: 3}});

    await hearsALineAndAMove({stream});

    expect(gameChat.cardIfAny()).toBeNull();
    expect(chat.tokens).toEqual([]);
  });

  test('should have no chat with someone without an account', async () => {
    const {chat, stream} = await opensTheGame({opponent: lichessGame.someoneWithoutAnAccount});

    await hearsALineAndAMove({stream});

    expect(gameChat.cardIfAny()).toBeNull();
    expect(chat.tokens).toEqual([]);
  });

  test('should show a line as it arrives, and not ask for earlier ones, when Lichess does not answer whose account it is', async () => {
    const {chat, stream} = await opensTheGame({}, '', () => HttpResponse.error());

    stream.sends(lichessChat.said('iris_mori', 'your move'));

    await waitFor(async () => expect(await gameChat.linesSaid()).toEqual([['iris_mori', 'your move']]));
    expect(await gameChat.says('Lichess did not answer, so earlier lines may be missing.')).toBeVisible();
    expect(chat.tokens).toEqual([]);
  });

  test('should have no chat once Lichess says the account is a child’s, however late', async () => {
    heldClock.hold();
    onTestFinished(() => void vi.useRealTimers());
    const sending = lichessGame.movesAt(lichess);
    const {asked, answers} = heldAccount();
    const {chat} = await opensTheGame({}, '', asked);
    await waitFor(() => expect(answers).toHaveLength(1));
    await heldClock.moves(6000);
    await chessBoard.whitePlays();
    await sending.sentInAll(1);
    await sending.takes();
    await waitFor(() => expect(answers).toHaveLength(2));
    await heldClock.moves(4000);
    await gameChat.says('Lichess did not answer, so earlier lines may be missing.');

    answers.forEach(answer => answer(HttpResponse.json({username: 'Ryan_D', kid: true})));

    await waitFor(() => expect(gameChat.cardIfAny()).toBeNull());
    expect(chat.tokens).toEqual([]);
  });

  test('should have no chat on a child’s account', async () => {
    const {chat, stream} = await opensTheGame({}, '', () => HttpResponse.json({username: 'Ryan_D', kid: true}));

    await hearsALineAndAMove({stream});

    expect(gameChat.cardIfAny()).toBeNull();
    expect(chat.tokens).toEqual([]);
  });
});
