import {waitFor} from '@testing-library/react';
import {http, HttpResponse} from 'msw';
import {Paths} from '@navigation';
import {timeLengths} from '@components/dates';
import {environment} from '@transport';
import {appAddress} from '@__test_support/appAddress';
import {server} from '@__test_support/server';
import type {PageTime} from '@page/pageTime';
import {lichessChat, lichessGame} from '@components/lichess/__test_support';
import {chessGame} from '../../../ChessGame/__test_support/chessGame';
import {chessBoard} from '../../../ChessGame/ChessBoard/__test_support/chessBoard';
import {gameChat} from '../__test_support/gameChat';
import {lichessWaitMilliseconds} from '../../../__test_support/lichessWaitMilliseconds';
import {playersTime} from '../../../__test_support/playersTime';
import {signIn} from '../../../seat/__test_support/signIn';

const {millisecondsInSecond} = timeLengths;

const answerDelayMilliseconds = 1000;

const lichess = environment.lichessDomain;

const board = `${Paths.games}?games-board=Xe0KZgVJ#chess-game`;

const notPassedOn = 'Lichess took your message but hasn’t shown it. It leaves out some messages, such as ones that are ' +
  'only emoji, are much like your last two, or are sent too quickly.';

const busy = 'Lichess is busy. Try again in a minute.';

const unansweredWords = 'Lichess did not answer, so your message may not have been sent.';

const behind = 'Lichess stopped answering, so this board may be behind. Trying again.';

const opensBeforeChatRead = async (time?: PageTime) => {
  const browser = signIn.siteBrowser();
  server.use(http.get(`${lichess}/api/account`, () => HttpResponse.json({username: 'Ryan_D'})));
  signIn.keptByAnotherTab({browser}, 'Ryan_D', 'lio_madeUp');
  const chat = lichessChat.askedAt(lichess);
  const lines = lichessGame.linesAt(lichess);
  const moves = lichessGame.movesAt(lichess);
  const streams = lichessGame.streamsAt(lichess);
  const {page} = signIn.gamesAt(board, signIn.asItIs, browser, time);
  const stream = await streams.live();
  stream.sends(lichessGame.full('', {opponent: lichessGame.person}));
  await chessGame.found();
  return {browser, chat, lines, moves, page, stream, streams};
};

const opensChat = async (time?: PageTime) => {
  const opened = await opensBeforeChatRead(time);
  await opened.chat.answers(1, [lichessChat.line('iris_mori', 'hi')]);
  await gameChat.says('hi');
  return opened;
};

const says = async (words: string, time?: PageTime) => {
  const opened = await opensChat(time);
  await gameChat.types(words);
  await gameChat.pressesEnter();
  return opened;
};

const makesMoveAwaitingAnswer = async (): Promise<void> => {
  await chessBoard.press('e2');
  await chessBoard.press('e4');
};

const isSaidOkTo = async (words: string) => {
  const {time, passes, waitStarts} = playersTime.stepped();
  const opened = await says(words, time);
  await makesMoveAwaitingAnswer();
  await passes(answerDelayMilliseconds);
  await opened.lines.takes();
  await waitStarts(lichessWaitMilliseconds);
  await opened.moves.sentInAll(1);
  return {...opened, passes};
};

describe('saying a line to the opponent', () => {
  test('should send what was typed when the player presses Enter', async () => {
    const {lines} = await says('good luck');

    expect(await lines.sentInAll(1)).toEqual(['good luck']);
  });

  test('should send what was typed when the player presses Send', async () => {
    const {lines} = await opensChat();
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

  // Lichess leaves the emoji out of a line (StringOps.scala, lichess-org/scalalib)
  test('should empty the field when Lichess has left out its emoji', async () => {
    const {lines, stream} = await says('good luck 🍀');
    await lines.takes();

    stream.sends(lichessChat.said('Ryan_D', 'good luck'));

    await waitFor(async () => expect(await gameChat.field()).toHaveValue(''));
  });

  test('should empty the field when it is shown before Lichess says ok', async () => {
    const {lines, stream} = await says('good luck');
    stream.sends(lichessChat.said('Ryan_D', 'good luck'));
    await waitFor(async () => expect(await gameChat.linesSaid()).toEqual([['iris_mori', 'hi'], ['you', 'good luck']]));
    expect(await gameChat.field()).toHaveValue('good luck');

    await lines.takes();

    await waitFor(async () => expect(await gameChat.field()).toHaveValue(''));
  });

  test('should leave the player in the field, ready for the next', async () => {
    const {lines, stream} = await says('good luck');
    await lines.takes();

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
    await opensChat();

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

const noAnswer = 'Lichess did not answer, so earlier lines may be missing.';

describe('a line sent while Lichess is asked for the earlier ones', () => {
  const said = lichessChat.line('ryan_d', 'gg');

  const sendsGg = async () => {
    const opened = await opensBeforeChatRead();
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
    await chessGame.whitePlays();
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
    const {chat, lines, stream} = await opensBeforeChatRead();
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
    const {chat, stream} = await opensBeforeChatRead();
    await chat.goesSilent(1);
    await gameChat.says(noAnswer);

    stream.sends(lichessChat.said('iris_mori', 'your move'));

    await gameChat.says('your move');
    expect(await gameChat.send()).toHaveAttribute('aria-disabled', 'false');
  });
});

describe('how long Lichess is given to answer for the earlier lines', () => {
  const opensOnSteppedTime = async () => {
    const {time, passes} = playersTime.stepped();
    const opened = await opensBeforeChatRead(time);
    await waitFor(() => expect(opened.chat.tokens).toHaveLength(1));
    return {...opened, passes};
  };

  const movesToStopAsking = async ({chat, moves}: Awaited<ReturnType<typeof opensOnSteppedTime>>): Promise<void> => {
    await chessGame.whitePlays();
    await moves.sentInAll(1);
    await moves.takes();
    await waitFor(() => expect(chat.tokens).toHaveLength(2));
  };

  test('should be ten seconds', async () => {
    const {passes} = await opensOnSteppedTime();
    await passes(10 * millisecondsInSecond - 1);
    expect(await gameChat.saysIfAny(noAnswer)).toBeNull();

    await passes(1);

    expect(await gameChat.says(noAnswer)).toBeVisible();
  });

  test('should be ten seconds more when a move stops the asking', async () => {
    const opened = await opensOnSteppedTime();
    await opened.passes(6 * millisecondsInSecond);
    await movesToStopAsking(opened);
    await opened.passes(10 * millisecondsInSecond - 1);
    expect(await gameChat.saysIfAny(noAnswer)).toBeNull();

    await opened.passes(1);

    expect(await gameChat.says(noAnswer)).toBeVisible();
  });

  test('should be ten seconds more when a line has Lichess asked again', async () => {
    const {chat, stream, passes} = await opensOnSteppedTime();
    await passes(6 * millisecondsInSecond);
    stream.sends(lichessChat.said('iris_mori', 'your move'));
    await gameChat.says('your move');
    await chat.answers(1, []);
    await waitFor(() => expect(chat.tokens).toHaveLength(2));
    await passes(10 * millisecondsInSecond - 1);
    expect(await gameChat.saysIfAny(noAnswer)).toBeNull();

    await passes(1);

    expect(await gameChat.says(noAnswer)).toBeVisible();
  });

  test('should no longer matter once it has answered', async () => {
    const {chat, passes} = await opensOnSteppedTime();
    await chat.answers(1, [lichessChat.line('iris_mori', 'hi')]);
    await gameChat.says('hi');

    await passes(11 * millisecondsInSecond);

    expect(await gameChat.saysIfAny(noAnswer)).toBeNull();
  });
});

describe('the minute after Lichess said it is busy', () => {
  test('should have a line that arrives shown, and Lichess not asked again', async () => {
    const {chat, stream} = await opensBeforeChatRead();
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
    const {passes} = await isSaidOkTo('good luck');

    await passes(lichessWaitMilliseconds);

    expect(await gameChat.says(notPassedOn)).toBeVisible();
    expect(await gameChat.field()).toHaveValue('good luck');
  });

  test('should not be said to be missing before that', async () => {
    const {passes} = await isSaidOkTo('good luck');

    await passes(3 * millisecondsInSecond);

    expect(await gameChat.saysIfAny(notPassedOn)).toBeNull();
  });

  test('should not be said to be missing while the connection is down', async () => {
    const {stream, passes} = await isSaidOkTo('good luck');
    stream.breaks();
    await chessGame.said(behind);

    await passes(6 * millisecondsInSecond);

    expect(await gameChat.saysIfAny(notPassedOn)).toBeNull();
  });

  test('should no longer be said to be missing once it arrives late', async () => {
    const {stream, passes} = await isSaidOkTo('good luck');
    await passes(lichessWaitMilliseconds);
    await gameChat.says(notPassedOn);

    stream.sends(lichessChat.said('Ryan_D', 'good luck'));

    await waitFor(async () => expect(await gameChat.saysIfAny(notPassedOn)).toBeNull());
    expect(await gameChat.field()).toHaveValue('');
  });

  test('should leave what the player has typed since when it arrives late', async () => {
    const {lines, stream} = await says('good luck');
    await lines.goesSilent();
    await gameChat.says(unansweredWords);
    await gameChat.types(', have fun');

    stream.sends(lichessChat.said('Ryan_D', 'good luck'));

    await waitFor(async () => expect(await gameChat.saysIfAny(unansweredWords)).toBeNull());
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
    const {stream, passes} = await isSaidOkTo('good luck');
    await passes(lichessWaitMilliseconds);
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

  test('should stay to be sent again when Lichess refuses it after an earlier one came late', async () => {
    const {lines, moves, stream, passes} = await isSaidOkTo('gg');
    await moves.takes();
    await passes(lichessWaitMilliseconds);
    await gameChat.says(notPassedOn);
    await gameChat.typesInstead('are you there?');
    await gameChat.pressesEnter();
    await lines.sentInAll(2);
    stream.sends(lichessChat.said('Ryan_D', 'gg'));
    await gameChat.says('gg');

    await lines.refuses(429);

    expect(await gameChat.says(busy)).toBeVisible();
    expect(await gameChat.field()).toHaveValue('are you there?');
  });
});

describe('a line still out when the player goes to another game and comes back', () => {
  test('should not have its missing answer said of the next line they send', async () => {
    const browser = signIn.siteBrowser();
    server.use(http.get(`${lichess}/api/account`, () => HttpResponse.json({username: 'Ryan_D'})));
    signIn.keptByAnotherTab({browser}, 'Ryan_D', 'lio_madeUp');
    server.use(http.get(`${lichess}/api/board/game/:id/chat`, () => HttpResponse.json([])));
    const lines = lichessGame.linesAt(lichess);
    const streams = lichessGame.streamsAt(lichess);
    const isShown = async (): Promise<void> => {
      (await streams.live()).sends(lichessGame.full('', {opponent: lichessGame.person}));
      await waitFor(async () => expect(await gameChat.field()).toHaveValue(''));
    };
    signIn.gamesAfter(`${Paths.games}?games-board=ot0therG#chess-game`, board, browser);
    await isShown();
    await gameChat.types('good luck');
    await gameChat.pressesEnter();
    await lines.sentInAll(1);
    await appAddress.back();
    await isShown();
    await appAddress.forward();
    await isShown();
    await gameChat.types('have fun');
    await gameChat.pressesEnter();

    await lines.goesSilent();

    expect(await lines.sentInAll(2)).toEqual(['good luck', 'have fun']);
    expect(await gameChat.saysIfAny(unansweredWords)).toBeNull();
  });
});

describe('the chat when the player signs out in another tab', () => {
  type OpenedChat = Awaited<ReturnType<typeof opensChat>>;

  const signsOutElsewhere = async ({browser}: OpenedChat): Promise<void> => {
    signIn.signsOutInAnotherTab({browser});
    await signIn.opener();
  };

  const signsInElsewhere = async ({browser, streams}: OpenedChat): Promise<void> => {
    signIn.keptByAnotherTab({browser}, 'Ryan_D', 'lio_newer');
    await signIn.player('Ryan_D');
    (await streams.live()).sends(lichessGame.full('', {opponent: lichessGame.person}));
  };

  test('should go', async () => {
    const opened = await opensChat();

    await signsOutElsewhere(opened);

    await waitFor(() => expect(gameChat.cardIfAny()).toBeNull());
  });

  test('should show each line once when they are back, with what was said meanwhile', async () => {
    const opened = await opensChat();
    await signsOutElsewhere(opened);

    await signsInElsewhere(opened);
    await opened.chat.answers(2, [lichessChat.line('iris_mori', 'hi'), lichessChat.line('iris_mori', 'still there?')]);

    await gameChat.says('still there?');
    expect(await gameChat.linesSaid()).toEqual([['iris_mori', 'hi'], ['iris_mori', 'still there?']]);
  });

  test('should let them send again when a line was out as they signed out', async () => {
    const opened = await opensChat();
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
  const ends = (stream: Awaited<ReturnType<typeof opensChat>>['stream']): void =>
    stream.sends(lichessGame.state('', 'resign', 'white'));

  const fieldGoes = (): Promise<void> => waitFor(async () => expect(await gameChat.fieldIfAny()).toBeNull());

  test('should go, and leave what was said', async () => {
    const {stream} = await opensChat();

    ends(stream);

    await fieldGoes();
    expect(await gameChat.linesSaid()).toEqual([['iris_mori', 'hi']]);
  });

  test('should leave a player who was typing at the Chat heading', async () => {
    const {stream} = await opensChat();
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

  test('should leave a player who was typing at the Chat heading, though they have gone to another window', async () => {
    const {page, stream} = await opensChat();
    await gameChat.types('good g');
    page.losesReaderToAnotherWindow();

    ends(stream);

    await fieldGoes();
    expect(await gameChat.heading()).toHaveFocus();
  });

  test('should leave a player who had gone on to the board where they are', async () => {
    const {stream} = await opensChat();
    await gameChat.types('good g');
    await chessBoard.press('e2');

    ends(stream);

    await fieldGoes();
    expect(await chessBoard.square('e2')).toHaveFocus();
  });

  test('should leave a player who had gone on to read the chat where they are', async () => {
    const {stream} = await opensChat();
    await gameChat.types('good g');
    await gameChat.goesToLog();

    ends(stream);

    await fieldGoes();
    expect(await gameChat.log()).toHaveFocus();
  });
});
