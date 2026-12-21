import {waitFor} from '@testing-library/react';
import {http, HttpResponse} from 'msw';
import {Paths} from '@navigation';
import {environment} from '@transport';
import {scrolling} from '@components/__test_support/scrolling';
import {heldClock} from '@__test_support/heldClock';
import {server} from '@__test_support/server';
import {chessBoard} from '../Chess/__test_support/chessBoard';
import {gameChat} from '../Chess/__test_support/gameChat';
import {lichessChat} from '../Chess/lichess/__test_support/lichessChat';
import {lichessGame} from '../Chess/lichess/__test_support/lichessGame';
import {signIn} from '../Chess/lichess/__test_support/signIn';

const lichess = environment.lichessDomain;

const aSecond = 1000;

const board = `${Paths.games}?games-board=Xe0KZgVJ#chess-game`;

const notPassedOn = 'Lichess may not have passed on your message. It leaves out one much like your last two.';

const busy = 'Lichess is busy. Try again in a minute.';

const noAnswerToTheLine = 'Lichess did not answer, so your message may not have been sent.';

const behind = 'Lichess stopped answering, so this board may be behind. Trying again.';

const opensBeforeTheChatIsRead = async () => {
  const browser = signIn.siteBrowser();
  server.use(http.get(`${lichess}/api/account`, () => HttpResponse.json({username: 'Ryan_D'})));
  signIn.keptByAnotherTab({browser}, 'Ryan_D', 'lio_madeUp');
  const chat = lichessChat.askedAt(lichess);
  const lines = lichessGame.linesAt(lichess);
  const moves = lichessGame.movesAt(lichess);
  const streams = lichessGame.streamsAt(lichess);
  signIn.gamesAt(board, signIn.asItIs, browser);
  const stream = await streams.live();
  stream.sends(lichessGame.full('', {opponent: lichessGame.person}));
  await chessBoard.gameFound();
  return {browser, chat, lines, moves, stream, streams};
};

const opensTheChat = async () => {
  const opened = await opensBeforeTheChatIsRead();
  await opened.chat.answers(1, [lichessChat.line('iris_mori', 'hi')]);
  await gameChat.says('hi');
  return opened;
};

const says = async (words: string) => {
  const opened = await opensTheChat();
  await gameChat.types(words);
  await gameChat.pressesEnter();
  return opened;
};

const holdsTheClock = (): void => {
  heldClock.hold();
  onTestFinished(() => void vi.useRealTimers());
};

const makesTheMoveThatWaitsForTheAnswer = async (): Promise<void> => {
  await chessBoard.press('e2');
  await chessBoard.press('e4');
};

const isSaidOkTo = async (words: string) => {
  const opened = await says(words);
  await makesTheMoveThatWaitsForTheAnswer();
  await opened.lines.takes();
  await opened.moves.sentInAll(1);
  return opened;
};

describe('saying a line to the opponent', () => {
  test('should send what was typed when the player presses Enter', async () => {
    const {lines} = await says('good luck');

    expect(await lines.sentInAll(1)).toEqual(['good luck']);
  });

  test('should send what was typed when the player presses Send', async () => {
    const {lines} = await opensTheChat();
    await gameChat.types('good luck');

    await gameChat.pressesSend();

    expect(await lines.sentInAll(1)).toEqual(['good luck']);
  });

  test('should show it in the chat as the player’s, and empty the field', async () => {
    const {lines, stream} = await says('good luck');
    await lines.takes();

    stream.sends(lichessChat.said('Ryan_D', 'good luck'));

    await waitFor(async () => expect(await gameChat.linesSaid()).toEqual([['iris_mori', 'hi'], ['you', 'good luck']]));
    expect(await gameChat.field()).toHaveValue('');
  });

  test('should empty the field when Lichess has lowered its capitals', async () => {
    const {stream} = await says('GOOD LUCK');

    stream.sends(lichessChat.said('Ryan_D', 'good luck'));

    await waitFor(async () => expect(await gameChat.field()).toHaveValue(''));
  });

  test('should leave the player in the field, ready for the next', async () => {
    const {stream} = await says('good luck');

    stream.sends(lichessChat.said('Ryan_D', 'good luck'));

    await waitFor(async () => expect(await gameChat.field()).toHaveValue(''));
    expect(await gameChat.field()).toHaveFocus();
  });

  test('should send nothing when only spaces were typed', async () => {
    const {lines} = await says('   ');

    await gameChat.types('good luck');
    await gameChat.pressesEnter();

    expect(await lines.sentInAll(1)).toEqual(['good luck']);
  });

  test('should take no more than the 140 characters Lichess does', async () => {
    await opensTheChat();

    await gameChat.types('a'.repeat(141));

    expect(await gameChat.field()).toHaveValue('a'.repeat(140));
  });

  test('should send one line at a time', async () => {
    const {lines, stream} = await says('good luck');
    await lines.sentInAll(1);

    await gameChat.pressesSend();
    stream.sends(lichessChat.said('Ryan_D', 'good luck'));
    await lines.takes();
    await waitFor(async () => expect(await gameChat.field()).toHaveValue(''));
    await gameChat.types('have fun');
    await gameChat.pressesEnter();

    expect(await lines.sentInAll(2)).toEqual(['good luck', 'have fun']);
  });

  test('should say that Send waits while a line is on its way', async () => {
    const {lines} = await says('good luck');
    await lines.sentInAll(1);

    expect(await gameChat.send()).toHaveAttribute('aria-disabled', 'true');
  });
});

describe('the chat a player has scrolled back to read', () => {
  const theNewestLine = scrolling.atTheTop('elsewhere');

  test('should go to its newest line when they send one', async () => {
    await opensTheChat();
    const landings = scrolling.recordLandings();
    await gameChat.types('good luck');

    await gameChat.pressesEnter();

    expect(landings).toEqual([theNewestLine]);
  });

  test('should stay where it is when they typed only spaces', async () => {
    await opensTheChat();
    const landings = scrolling.recordLandings();
    await gameChat.types('   ');

    await gameChat.pressesEnter();

    expect(landings).toEqual([]);
  });

  test('should stay where it is while a line is out', async () => {
    await says('good luck');
    const landings = scrolling.recordLandings();
    await gameChat.types('have fun');

    await gameChat.pressesEnter();

    expect(landings).toEqual([]);
  });
});

const noAnswer = 'Lichess did not answer, so earlier lines may be missing.';

describe('a line sent while Lichess is asked for the earlier ones', () => {
  const said = lichessChat.line('ryan_d', 'gg');

  const sendsGg = async () => {
    const opened = await opensBeforeTheChatIsRead();
    await waitFor(() => expect(opened.chat.tokens).toHaveLength(1));
    await gameChat.types('gg');
    await gameChat.pressesEnter();
    return opened;
  };

  test('should go out once Lichess has answered', async () => {
    const {chat, lines} = await sendsGg();

    await chat.answers(1, [lichessChat.line('iris_mori', 'hi')]);

    expect(await lines.sentInAll(1)).toEqual(['gg']);
  });

  test('should still be out when the player had said the same before', async () => {
    const {chat} = await sendsGg();

    await chat.answers(1, [said]);

    await gameChat.says('gg');
    expect(await gameChat.field()).toHaveValue('gg');
    expect(await gameChat.send()).toHaveAttribute('aria-disabled', 'true');
  });

  test('should still be out when the opponent speaks during the asking and again after it', async () => {
    const {chat, lines, stream} = await sendsGg();
    stream.sends(lichessChat.said('iris_mori', 'hello?'));
    await gameChat.says('hello?');
    await chat.answers(1, [said]);
    await lines.sentInAll(1);

    stream.sends(lichessChat.said('iris_mori', 'your move'));

    await gameChat.says('your move');
    expect(await gameChat.field()).toHaveValue('gg');
    expect(await gameChat.send()).toHaveAttribute('aria-disabled', 'true');
  });

  test('should empty the field when it arrives while Lichess is asked again', async () => {
    const {chat, lines, stream} = await sendsGg();
    stream.sends(lichessChat.said('iris_mori', 'hello?'));
    await gameChat.says('hello?');
    await chat.answers(1, [said]);
    await lines.takes();

    stream.sends(lichessChat.said('Ryan_D', 'gg'));

    await waitFor(async () => expect(await gameChat.field()).toHaveValue(''));
  });

  test('should empty the field when a move has it go out first, before Lichess has answered', async () => {
    const {chat, lines, stream} = await sendsGg();
    await chessBoard.whitePlays();
    await lines.takes();
    expect(chat.tokens).toHaveLength(1);

    stream.sends(lichessChat.said('Ryan_D', 'gg'));

    await waitFor(async () => expect(await gameChat.field()).toHaveValue(''));
  });

  test('should be sent once Lichess did not answer', async () => {
    const {chat, lines} = await sendsGg();

    await chat.goesSilent(1);

    expect(await lines.sentInAll(1)).toEqual(['gg']);
  });
});

describe('a line sent while earlier lines may be missing', () => {
  test('should not count what the player said before as its arrival, once Lichess answers for the earlier lines', async () => {
    const {chat, lines, stream} = await opensBeforeTheChatIsRead();
    await chat.goesSilent(1);
    await gameChat.says(noAnswer);
    await gameChat.types('good luck');
    await gameChat.pressesEnter();
    await lines.takes();
    stream.sends(lichessChat.said('iris_mori', 'your move'));

    await chat.answers(2, [lichessChat.line('ryan_d', 'good luck'), lichessChat.line('iris_mori', 'your move')]);

    await gameChat.says('good luck');
    expect(await gameChat.field()).toHaveValue('good luck');
    expect(await gameChat.send()).toHaveAttribute('aria-disabled', 'true');
  });

  test('should not wait for Lichess to be asked again when the opponent speaks', async () => {
    const {chat, stream} = await opensBeforeTheChatIsRead();
    await chat.goesSilent(1);
    await gameChat.says(noAnswer);

    stream.sends(lichessChat.said('iris_mori', 'your move'));

    await gameChat.says('your move');
    expect(await gameChat.send()).toHaveAttribute('aria-disabled', 'false');
  });
});

describe('how long Lichess is given to answer for the earlier lines', () => {
  const opensOnAHeldClock = async () => {
    holdsTheClock();
    const opened = await opensBeforeTheChatIsRead();
    await waitFor(() => expect(opened.chat.tokens).toHaveLength(1));
    return opened;
  };

  const aMoveStopsTheAsking = async ({chat, moves}: Awaited<ReturnType<typeof opensOnAHeldClock>>): Promise<void> => {
    await chessBoard.whitePlays();
    await moves.sentInAll(1);
    await moves.takes();
    await waitFor(() => expect(chat.tokens).toHaveLength(2));
  };

  test('should be ten seconds', async () => {
    await opensOnAHeldClock();
    await heldClock.moves(8 * aSecond);
    expect(await gameChat.saysIfAny(noAnswer)).toBeNull();

    await heldClock.moves(2 * aSecond);

    expect(await gameChat.says(noAnswer)).toBeVisible();
  });

  test('should be ten seconds more when a move stops the asking', async () => {
    const opened = await opensOnAHeldClock();
    await heldClock.moves(6 * aSecond);
    await aMoveStopsTheAsking(opened);
    await heldClock.moves(8 * aSecond);
    expect(await gameChat.saysIfAny(noAnswer)).toBeNull();

    await heldClock.moves(2 * aSecond);

    expect(await gameChat.says(noAnswer)).toBeVisible();
  });

  test('should be ten seconds more when a line has Lichess asked again', async () => {
    const {chat, stream} = await opensOnAHeldClock();
    await heldClock.moves(6 * aSecond);
    stream.sends(lichessChat.said('iris_mori', 'your move'));
    await gameChat.says('your move');
    await chat.answers(1, []);
    await waitFor(() => expect(chat.tokens).toHaveLength(2));
    await heldClock.moves(8 * aSecond);
    expect(await gameChat.saysIfAny(noAnswer)).toBeNull();

    await heldClock.moves(2 * aSecond);

    expect(await gameChat.says(noAnswer)).toBeVisible();
  });

  test('should no longer matter once it has answered', async () => {
    const {chat} = await opensOnAHeldClock();
    await chat.answers(1, [lichessChat.line('iris_mori', 'hi')]);
    await gameChat.says('hi');

    await heldClock.moves(11 * aSecond);

    expect(await gameChat.saysIfAny(noAnswer)).toBeNull();
  });
});

describe('the minute after Lichess said it is busy', () => {
  test('should have a line that arrives shown, and Lichess not asked again', async () => {
    const {chat, stream} = await opensBeforeTheChatIsRead();
    await chat.refuses(1, 429);
    await gameChat.says('Lichess is busy, so earlier lines may be missing.');

    stream.sends(lichessChat.said('iris_mori', 'your move'));

    await gameChat.says('your move');
    expect(chat.tokens).toHaveLength(1);
  });
});

describe('a line that does not arrive', () => {
  test('should be said not to have been taken, and stay to be sent again', async () => {
    const {lines} = await says('good luck');

    await lines.refuses(429);

    expect(await gameChat.says(busy)).toBeVisible();
    expect(await gameChat.field()).toHaveValue('good luck');
  });

  test('should be said to be missing five seconds after Lichess said ok', async () => {
    holdsTheClock();
    await isSaidOkTo('good luck');

    await heldClock.moves(5 * aSecond);

    expect(await gameChat.says(notPassedOn)).toBeVisible();
    expect(await gameChat.field()).toHaveValue('good luck');
  });

  test('should not be said to be missing before that', async () => {
    holdsTheClock();
    await isSaidOkTo('good luck');

    await heldClock.moves(3 * aSecond);

    expect(await gameChat.saysIfAny(notPassedOn)).toBeNull();
  });

  test('should not be said to be missing while the connection is down', async () => {
    holdsTheClock();
    const {stream} = await isSaidOkTo('good luck');
    stream.breaks();
    await chessBoard.resultSaid(behind);

    await heldClock.moves(6 * aSecond);

    expect(await gameChat.saysIfAny(notPassedOn)).toBeNull();
  });

  test('should no longer be said to be missing once it arrives late', async () => {
    holdsTheClock();
    const {stream} = await isSaidOkTo('good luck');
    await heldClock.moves(5 * aSecond);
    await gameChat.says(notPassedOn);

    stream.sends(lichessChat.said('Ryan_D', 'good luck'));

    await waitFor(async () => expect(await gameChat.saysIfAny(notPassedOn)).toBeNull());
    expect(await gameChat.field()).toHaveValue('');
  });

  test('should leave what the player has typed since when it arrives late', async () => {
    const {lines, stream} = await says('good luck');
    await lines.goesSilent();
    await gameChat.says(noAnswerToTheLine);
    await gameChat.types(', have fun');

    stream.sends(lichessChat.said('Ryan_D', 'good luck'));

    await waitFor(async () => expect(await gameChat.saysIfAny(noAnswerToTheLine)).toBeNull());
    expect(await gameChat.field()).toHaveValue('good luck, have fun');
  });

  test('should still be said to be refused when the player says the same on lichess.org', async () => {
    const {lines, stream} = await says('good luck');
    await lines.refuses(429);
    await gameChat.says(busy);

    stream.sends(lichessChat.said('Ryan_D', 'good luck'));

    await waitFor(async () => expect(await gameChat.linesSaid()).toEqual([['iris_mori', 'hi'], ['you', 'good luck']]));
    expect(await gameChat.says(busy)).toBeVisible();
    expect(await gameChat.field()).toHaveValue('good luck');
  });
});

describe('a line that is out when another line of the player’s arrives', () => {
  test('should still be out when the other is an earlier one, come late', async () => {
    holdsTheClock();
    const {stream} = await isSaidOkTo('good luck');
    await heldClock.moves(5 * aSecond);
    await gameChat.says(notPassedOn);
    await gameChat.typesInstead('have fun');
    await gameChat.pressesEnter();

    stream.sends(lichessChat.said('Ryan_D', 'good luck'));

    await gameChat.says('good luck');
    expect(await gameChat.field()).toHaveValue('have fun');
    expect(await gameChat.send()).toHaveAttribute('aria-disabled', 'true');
  });

  test('should still be out when the player said the other on lichess.org', async () => {
    const {stream} = await says('good luck');

    stream.sends(lichessChat.said('Ryan_D', 'hello from my phone'));

    await gameChat.says('hello from my phone');
    expect(await gameChat.field()).toHaveValue('good luck');
    expect(await gameChat.send()).toHaveAttribute('aria-disabled', 'true');
  });

  test('should be said to be missing when Lichess never shows it', async () => {
    holdsTheClock();
    const {stream} = await isSaidOkTo('good luck');
    stream.sends(lichessChat.said('Ryan_D', 'hello from my phone'));
    await gameChat.says('hello from my phone');

    await heldClock.moves(5 * aSecond);

    expect(await gameChat.says(notPassedOn)).toBeVisible();
    expect(await gameChat.field()).toHaveValue('good luck');
  });
});

describe('the chat when the player signs out in another tab', () => {
  type Opened = Awaited<ReturnType<typeof opensTheChat>>;

  const signsOutElsewhere = async ({browser}: Opened): Promise<void> => {
    signIn.signsOutInAnotherTab({browser});
    await signIn.opener();
  };

  const signsInElsewhere = async ({browser, streams}: Opened): Promise<void> => {
    signIn.keptByAnotherTab({browser}, 'Ryan_D', 'lio_newer');
    await signIn.player('Ryan_D');
    (await streams.live()).sends(lichessGame.full('', {opponent: lichessGame.person}));
  };

  test('should go', async () => {
    const opened = await opensTheChat();

    await signsOutElsewhere(opened);

    await waitFor(() => expect(gameChat.cardIfAny()).toBeNull());
  });

  test('should show each line once when they are back, with what was said meanwhile', async () => {
    const opened = await opensTheChat();
    await signsOutElsewhere(opened);

    await signsInElsewhere(opened);
    await opened.chat.answers(2, [lichessChat.line('iris_mori', 'hi'), lichessChat.line('iris_mori', 'still there?')]);

    await gameChat.says('still there?');
    expect(await gameChat.linesSaid()).toEqual([['iris_mori', 'hi'], ['iris_mori', 'still there?']]);
  });

  test('should let them send again when a line was out as they signed out', async () => {
    const opened = await opensTheChat();
    await gameChat.types('good luck');
    await gameChat.pressesEnter();
    await opened.lines.sentInAll(1);
    await signsOutElsewhere(opened);
    await opened.lines.refuses(401);

    await signsInElsewhere(opened);
    await opened.chat.answers(2, [lichessChat.line('iris_mori', 'hi')]);

    await waitFor(async () => expect(await gameChat.send()).toHaveAttribute('aria-disabled', 'false'));
    await gameChat.pressesSend();
    expect(await opened.lines.sentInAll(2)).toEqual(['good luck', 'good luck']);
  });
});

describe('the field when the game ends', () => {
  const ends = (stream: Awaited<ReturnType<typeof opensTheChat>>['stream']): void =>
    stream.sends(lichessGame.state('', 'resign', 'white'));

  const fieldGoes = (): Promise<void> => waitFor(async () => expect(await gameChat.fieldIfAny()).toBeNull());

  test('should go, and leave what was said', async () => {
    const {stream} = await opensTheChat();

    ends(stream);

    await fieldGoes();
    expect(await gameChat.linesSaid()).toEqual([['iris_mori', 'hi']]);
  });

  test('should leave a player who was typing at the Chat heading', async () => {
    const {stream} = await opensTheChat();
    await gameChat.types('good g');

    ends(stream);

    await fieldGoes();
    expect(await gameChat.heading()).toHaveFocus();
  });

  test('should leave a player whose line is out at the Chat heading', async () => {
    const {lines, stream} = await says('good game');
    await lines.sentInAll(1);

    ends(stream);

    await fieldGoes();
    expect(await gameChat.heading()).toHaveFocus();
  });

  test('should leave a player who had gone on to the board where they are', async () => {
    const {stream} = await opensTheChat();
    await gameChat.types('good g');
    await chessBoard.press('e2');

    ends(stream);

    await fieldGoes();
    expect(await chessBoard.square('e2')).toHaveFocus();
  });

  test('should leave a player who had gone on to read the chat where they are', async () => {
    const {stream} = await opensTheChat();
    await gameChat.types('good g');
    await gameChat.goesToTheLog();

    ends(stream);

    await fieldGoes();
    expect(await gameChat.log()).toHaveFocus();
  });
});
