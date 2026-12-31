import {asyncFailure, asyncResult, asyncSuccess, Result} from '@ryandur/sand';
import {timeLengths} from '@components/dates';
import {HTTPError} from '@transport';
import {Clock} from '@components/chess/clock';
import {chatLines} from '../../__test_support/chatLines';
import {lichessChat} from '../../__test_support/lichessChat';
import {GameFields, lichessGame} from '../../__test_support/lichessGame';
import {gameStream, GameNews} from '../gameStream';
import {NamedLine} from '../gameChat';
import {steppedLichess} from '../../__test_support/steppedLichess';

const {millisecondsInSecond} = timeLengths;

const lichess = 'https://lichess.test';

type ChatReader = () => Result.Async<readonly NamedLine[], 'withheld'>;

const withheld: ChatReader = () => asyncFailure('withheld');

const notYetAnswered: ChatReader = () =>
  asyncResult(new Promise<readonly NamedLine[]>(() => undefined)).or(() => withheld());

const follows = ({request, passes, waitStarts} = steppedLichess(), readsChat = notYetAnswered) => {
  const news: GameNews[] = [];
  const asked = {...request, token: 'lio_madeUp', player: 'Ryan_D', id: 'Xe0KZgVJ', readsChat, shown: () => []};
  const stops = gameStream.listen(asked, told => void news.push(told));
  onTestFinished(stops);
  return {news, stops, passes, waitStarts};
};

const moves = [{from: 'e2', to: 'e4'}];

const timesBehind = (news: readonly GameNews[]): number => news.filter(({type}) => type === 'fellBehind').length;

const dropsOnceOpen = async (
  streams: ReturnType<typeof lichessGame.streamsAt>, news: readonly GameNews[], time: number
): Promise<void> => {
  const stream = await streams.opens(time);
  stream.sends(lichessGame.full(''));
  stream.closes();
  await vi.waitFor(() => expect(timesBehind(news)).toBe(time));
};

const newest = (news: readonly GameNews[]): GameNews => news[news.length - 1];

const drawOfferers = (news: readonly GameNews[]): unknown[] =>
  news.flatMap(told => told.type === 'position' ? [told.drawOfferedBy] : []);

describe('following a game on Lichess', () => {
  test('should tell the side the player has, the computer’s level and the moves so far', async () => {
    const streams = lichessGame.streamsAt(lichess);
    const {news} = follows();

    (await streams.opens(1)).sends(lichessGame.full('e2e4', {side: 'black'}));

    await vi.waitFor(() => expect(news).toEqual([
      {type: 'position', side: 'black', opponent: {type: 'computer', level: 3}, moves}
    ]));
    expect(streams.tokens).toEqual(['Bearer lio_madeUp']);
  });

  const clockToldFrom = async (line: Record<string, unknown>): Promise<unknown> => {
    const streams = lichessGame.streamsAt(lichess);
    const {news} = follows();
    (await streams.opens(1)).sends(line);
    await vi.waitFor(() => expect(news).toHaveLength(1));
    return news[0].type === 'position' && news[0].clock;
  };

  const clockToldOf = (timed: Clock): Promise<unknown> => clockToldFrom(lichessGame.full('e2e4', {timed}));

  test('should tell the clock for the whole game', async () => {
    expect(await clockToldOf({type: 'wholeGame', amount: 10, unit: 'minutes', secondsAdded: 5}))
      .toEqual({type: 'wholeGame', amount: 10, unit: 'minutes', secondsAdded: 5});
  });

  test('should tell a clock that is no whole number of minutes in seconds', async () => {
    expect(await clockToldOf({type: 'wholeGame', amount: 1.5, unit: 'minutes', secondsAdded: 0}))
      .toEqual({type: 'wholeGame', amount: 90, unit: 'seconds', secondsAdded: 0});
  });

  test('should tell the days for each move', async () => {
    expect(await clockToldOf({type: 'eachMove', days: 3})).toEqual({type: 'eachMove', days: 3});
  });

  test('should tell a clock with no starting time in seconds', async () => {
    expect(await clockToldOf({type: 'wholeGame', amount: 0, unit: 'minutes', secondsAdded: 5}))
      .toEqual({type: 'wholeGame', amount: 0, unit: 'seconds', secondsAdded: 5});
  });

  test('should tell the time each side has left', async () => {
    const streams = lichessGame.streamsAt(lichess);
    const {news} = follows();
    const stream = await streams.opens(1);

    stream.sends(lichessGame.full('e2e4', {
      timed: {type: 'wholeGame', amount: 10, unit: 'minutes', secondsAdded: 0},
      timeLeft: {white: 590_000, black: 600_000}
    }));
    stream.sends({
      ...lichessGame.state('e2e4 e7e5'), ...lichessGame.timesSent({white: 590_000, black: 585_000})
    });

    await vi.waitFor(() => expect(news.map(told => told.type === 'position' && told.timeLeft))
      .toEqual([{white: 590_000, black: 600_000}, {white: 590_000, black: 585_000}]));
  });

  test('should tell no time left in a game without a clock', async () => {
    const streams = lichessGame.streamsAt(lichess);
    const {news} = follows();

    (await streams.opens(1)).sends(lichessGame.full('e2e4'));

    await vi.waitFor(() => expect(news).toHaveLength(1));
    expect(news[0].type === 'position' && news[0].timeLeft).toBeUndefined();
  });

  test('should tell the game all the same when its clock is nothing this site knows', async () => {
    expect(await clockToldFrom({...lichessGame.full('e2e4'), clock: 'sundial'})).toBeUndefined();
  });

  test('should tell each position that comes after', async () => {
    const streams = lichessGame.streamsAt(lichess);
    const {news} = follows();
    const stream = await streams.opens(1);
    stream.sends(lichessGame.full(''));

    stream.sends(lichessGame.state('e2e4'));

    await vi.waitFor(() =>
      expect(newest(news)).toEqual({type: 'position', side: 'white', opponent: {type: 'computer', level: 3}, moves}));
  });

  test('should pass over the lines that are not about the position', async () => {
    const streams = lichessGame.streamsAt(lichess);
    const {news} = follows();
    const stream = await streams.opens(1);
    stream.staysOpen();
    stream.sends({type: 'chatLine', room: 'player', username: 'lichess', text: 'hello'});

    stream.sends(lichessGame.full(''));

    await vi.waitFor(() => expect(news).toHaveLength(1));
  });

  test('should say the game is behind, and open it again, when the stream drops', async () => {
    const streams = lichessGame.streamsAt(lichess);
    const {news, passes} = follows();
    const stream = await streams.opens(1);
    stream.sends(lichessGame.full(''));
    stream.breaks();
    await vi.waitFor(() => expect(newest(news)).toEqual({type: 'fellBehind', why: 'silent'}));

    await passes(millisecondsInSecond);

    (await streams.opens(2)).sends(lichessGame.full('e2e4'));
    await vi.waitFor(() => expect(newest(news)).toMatchObject({type: 'position', moves}));
  });

  test('should wait longer each time the stream will not open', async () => {
    const asked = lichessGame.answersWith(lichess, 502);
    const {news, passes} = follows();
    await vi.waitFor(() => expect(timesBehind(news)).toBe(1));
    await passes(millisecondsInSecond);
    await vi.waitFor(() => expect(timesBehind(news)).toBe(2));

    await passes(millisecondsInSecond);

    expect(asked).toHaveLength(2);
    await passes(millisecondsInSecond);
    await vi.waitFor(() => expect(asked).toHaveLength(3));
  });

  test('should try again within a minute, however often the stream has not opened', async () => {
    const asked = lichessGame.answersWith(lichess, 502);
    const {news, passes} = follows();
    await vi.waitFor(() => expect(timesBehind(news)).toBe(1));
    for (const [tried, seconds] of [1, 2, 4, 8, 16, 32].entries()) {
      await passes(seconds * millisecondsInSecond);
      await vi.waitFor(() => expect(timesBehind(news)).toBe(tried + 2));
    }

    await passes(60 * millisecondsInSecond);

    await vi.waitFor(() => expect(asked).toHaveLength(8));
  });

  test('should wait longer each time the stream closes as soon as it has opened', async () => {
    const streams = lichessGame.streamsAt(lichess);
    const {news, passes} = follows();
    await dropsOnceOpen(streams, news, 1);
    await passes(millisecondsInSecond);
    await dropsOnceOpen(streams, news, 2);

    await passes(millisecondsInSecond);

    expect(streams.timesOpened()).toBe(2);
    await passes(millisecondsInSecond);
    await streams.opens(3);
  });

  test('should wait only a second again after a stream that lasted', async () => {
    const streams = lichessGame.streamsAt(lichess);
    const {news, passes} = follows();
    await dropsOnceOpen(streams, news, 1);
    await passes(millisecondsInSecond);
    await dropsOnceOpen(streams, news, 2);
    await passes(2 * millisecondsInSecond);
    const lasting = await streams.opens(3);
    lasting.sends(lichessGame.full(''));
    lasting.staysOpen();
    lasting.closes();
    await vi.waitFor(() => expect(timesBehind(news)).toBe(3));

    await passes(millisecondsInSecond);

    await vi.waitFor(() => expect(streams.timesOpened()).toBe(4));
  });

  test('should wait a minute when Lichess says there are too many requests', async () => {
    const asked = lichessGame.answersWith(lichess, 429);
    const {news, passes} = follows();
    await vi.waitFor(() => expect(news).toEqual([{type: 'fellBehind', why: 'busy'}]));

    await passes(50 * millisecondsInSecond);

    expect(asked).toHaveLength(1);
    await passes(10 * millisecondsInSecond);
    await vi.waitFor(() => expect(asked).toHaveLength(2));
  });

  test('should not open in the minute after Lichess says another request was one too many', async () => {
    const streams = lichessGame.streamsAt(lichess);
    const lichessInUse = steppedLichess();
    await lichessInUse.request.lichessRequests
      .ask(() => asyncFailure<HTTPError, string>(HTTPError.TOO_MANY_REQUESTS)).value;
    const {news, passes} = follows(lichessInUse);

    await passes(50 * millisecondsInSecond);

    expect(news).toEqual([{type: 'fellBehind', why: 'busy'}]);
    expect(streams.timesOpened()).toBe(0);
    await passes(10 * millisecondsInSecond);
    await streams.opens(1);
  });

  test('should take twenty seconds without a line for a dropped stream', async () => {
    const streams = lichessGame.streamsAt(lichess);
    const {news, passes} = follows();
    (await streams.opens(1)).sends(lichessGame.full(''));
    await vi.waitFor(() => expect(news).toHaveLength(1));

    await passes(20 * millisecondsInSecond);

    await vi.waitFor(() => expect(newest(news)).toEqual({type: 'fellBehind', why: 'silent'}));
  });

  test('should take an empty line for a stream that is still there', async () => {
    const streams = lichessGame.streamsAt(lichess);
    const {news, passes, waitStarts} = follows();
    const stream = await streams.opens(1);
    stream.sends(lichessGame.full(''));
    await vi.waitFor(() => expect(news).toHaveLength(1));
    await passes(15 * millisecondsInSecond);
    stream.staysOpen();
    await waitStarts(20 * millisecondsInSecond);

    await passes(15 * millisecondsInSecond);

    expect(news).toHaveLength(1);
  });

  test('should leave a finished game alone once Lichess closes it', async () => {
    const streams = lichessGame.streamsAt(lichess);
    const {news, passes} = follows();
    const stream = await streams.opens(1);
    stream.sends(lichessGame.full('e2e4', {status: 'resign', winner: 'black'}));
    stream.closes();
    await vi.waitFor(() => expect(news).toHaveLength(1));

    await passes(60 * millisecondsInSecond);

    expect(news).toEqual([
      {
        type: 'position', side: 'white', opponent: {type: 'computer', level: 3}, moves,
        ending: {type: 'resigned', side: 'white'}
      }
    ]);
    expect(streams.timesOpened()).toBe(1);
  });

  test('should let go of the stream once the game has ended', async () => {
    const streams = lichessGame.streamsAt(lichess);
    follows();
    const stream = await streams.opens(1);

    stream.sends(lichessGame.full('e2e4', {status: 'resign', winner: 'black'}));

    await vi.waitFor(() => expect(stream.isLive()).toBe(false));
  });

  test('should let go of the stream once the game ends after it has opened', async () => {
    const streams = lichessGame.streamsAt(lichess);
    const {news} = follows();
    const stream = await streams.opens(1);
    stream.sends(lichessGame.full(''));
    await vi.waitFor(() => expect(news).toHaveLength(1));

    stream.sends(lichessGame.state('e2e4', 'resign', 'black'));

    await vi.waitFor(() => expect(stream.isLive()).toBe(false));
  });

  test('should tell nothing that comes in the same breath after the game has ended', async () => {
    const streams = lichessGame.streamsAt(lichess);
    const {news} = follows();
    const stream = await streams.opens(1);

    stream.sendsTogether([lichessGame.full('e2e4', {status: 'resign', winner: 'black'}), lichessGame.state('e2e4 e7e5')]);

    await vi.waitFor(() => expect(stream.isLive()).toBe(false));
    expect(news).toEqual([expect.objectContaining({type: 'position', moves})]);
  });

  test('should say the sign-in has ended, and ask no more, when Lichess no longer takes the token', async () => {
    const asked = lichessGame.answersWith(lichess, 401);
    const {news, passes} = follows();
    await vi.waitFor(() => expect(news).toEqual([{type: 'signInEnded'}]));

    await passes(60 * millisecondsInSecond);

    expect(asked).toHaveLength(1);
  });

  test('should say the game is not there, and ask no more, when Lichess has none of the player’s', async () => {
    const asked = lichessGame.answersWith(lichess, 404);
    const {news, passes} = follows();
    await vi.waitFor(() => expect(news).toEqual([{type: 'notFound'}]));

    await passes(60 * millisecondsInSecond);

    expect(asked).toHaveLength(1);
  });

  test('should tell the name of the person across the board', async () => {
    const streams = lichessGame.streamsAt(lichess);
    const {news} = follows();

    (await streams.opens(1)).sends(lichessGame.full('e2e4', {side: 'black', opponent: lichessGame.person}));

    await vi.waitFor(() => expect(news).toEqual([
      {type: 'position', side: 'black', opponent: {type: 'person', name: 'iris_mori'}, moves}
    ]));
  });

  test('should tell no name for a person without an account', async () => {
    const streams = lichessGame.streamsAt(lichess);
    const {news} = follows();

    (await streams.opens(1)).sends(lichessGame.full('e2e4', {opponent: lichessGame.anonymousOpponent}));

    await vi.waitFor(() => expect(news).toEqual([
      {type: 'position', side: 'white', opponent: {type: 'person'}, moves}
    ]));
  });

  test('should go on with the game when the other player writes the name of Lichess’s first line', async () => {
    const streams = lichessGame.streamsAt(lichess);
    const {news} = follows();
    const stream = await streams.opens(1);
    stream.sends(lichessGame.full('', {opponent: lichessGame.person}));
    stream.sends({type: 'chatLine', room: 'player', username: 'iris_mori', text: 'gameFull'});

    stream.sends(lichessGame.state('e2e4'));

    await vi.waitFor(() => expect(news).toMatchObject([
      {type: 'position', moves: []}, {type: 'chat', lines: [chatLines.said('opponent', 'gameFull')]}, {type: 'position', moves}
    ]));
  });

  test('should tell the moves that are left when one is taken back', async () => {
    const streams = lichessGame.streamsAt(lichess);
    const {news} = follows();
    const stream = await streams.opens(1);
    stream.sends(lichessGame.full('e2e4 e7e5', {opponent: lichessGame.person}));

    stream.sends(lichessGame.state('e2e4'));

    await vi.waitFor(() => expect(newest(news)).toMatchObject({type: 'position', moves}));
  });

  test('should pass over the line that says the opponent has left', async () => {
    const streams = lichessGame.streamsAt(lichess);
    const {news} = follows();
    const stream = await streams.opens(1);
    stream.sends(lichessGame.full('', {opponent: lichessGame.person}));
    stream.sends({type: 'opponentGone', gone: true, claimWinInSeconds: 8});

    stream.sends(lichessGame.state('e2e4'));

    await vi.waitFor(() => expect(news).toMatchObject([
      {type: 'position', moves: []}, {type: 'position', moves}
    ]));
  });

  describe('when a draw is offered', () => {
    const opensAgainstPerson = async () => {
      const streams = lichessGame.streamsAt(lichess);
      const {news} = follows();
      const stream = await streams.opens(1);
      stream.sends(lichessGame.full('e2e4', {opponent: lichessGame.person}));
      return {news, stream};
    };

    test('should tell that Black offers it', async () => {
      const {news, stream} = await opensAgainstPerson();

      stream.sends(lichessGame.offersDraw('e2e4', 'black'));

      await vi.waitFor(() => expect(drawOfferers(news)).toEqual([undefined, 'black']));
    });

    test('should tell that White offers it', async () => {
      const {news, stream} = await opensAgainstPerson();

      stream.sends(lichessGame.offersDraw('e2e4', 'white'));

      await vi.waitFor(() => expect(drawOfferers(news)).toEqual([undefined, 'white']));
    });

    test('should tell an offer that was there when the game was opened', async () => {
      const streams = lichessGame.streamsAt(lichess);
      const {news} = follows();

      (await streams.opens(1))
        .sends(lichessGame.full('e2e4', {opponent: lichessGame.person, drawOfferedBy: 'black'}));

      await vi.waitFor(() => expect(drawOfferers(news)).toEqual(['black']));
    });

    test('should tell the offer is gone once Lichess says Black declined it', async () => {
      const {news, stream} = await opensAgainstPerson();
      stream.sends(lichessGame.offersDraw('e2e4', 'white'));

      stream.sends(lichessGame.declinesDraw('black'));

      await vi.waitFor(() => expect(drawOfferers(news)).toEqual([undefined, 'white', undefined]));
      expect(newest(news)).toMatchObject({type: 'position', moves});
    });

    test('should tell the offer is gone once Lichess says White declined it', async () => {
      const {news, stream} = await opensAgainstPerson();
      stream.sends(lichessGame.offersDraw('e2e4', 'black'));

      stream.sends(lichessGame.declinesDraw('white'));

      await vi.waitFor(() => expect(drawOfferers(news)).toEqual([undefined, 'black', undefined]));
    });

    test('should keep the offer when the other player only writes that they decline', async () => {
      const {news, stream} = await opensAgainstPerson();
      stream.sends(lichessGame.offersDraw('e2e4', 'white'));

      stream.sends({...lichessGame.declinesDraw('black'), username: 'iris_mori'});
      stream.sends(lichessGame.offersDraw('e2e4 e7e5', 'white'));

      await vi.waitFor(() => expect(drawOfferers(news)).toEqual([undefined, 'white', 'white']));
    });

    test('should tell nothing when Lichess says a draw was declined and none is offered', async () => {
      const {news, stream} = await opensAgainstPerson();

      stream.sends(lichessGame.declinesDraw('black'));
      stream.sends(lichessGame.state('e2e4 e7e5'));

      await vi.waitFor(() => expect(newest(news)).toMatchObject({moves: [...moves, {from: 'e7', to: 'e5'}]}));
      expect(news).toHaveLength(2);
    });

    test('should tell no time left when a draw is declined, since Lichess sends none then', async () => {
      const streams = lichessGame.streamsAt(lichess);
      const {news} = follows();
      const stream = await streams.opens(1);
      stream.sends(lichessGame.full('e2e4', {
        opponent: lichessGame.person, drawOfferedBy: 'white',
        timed: {type: 'wholeGame', amount: 10, unit: 'minutes', secondsAdded: 0},
        timeLeft: {white: 590_000, black: 600_000}
      }));

      stream.sends(lichessGame.declinesDraw('black'));

      await vi.waitFor(() => expect(news.map(told => told.type === 'position' && told.timeLeft))
        .toEqual([{white: 590_000, black: 600_000}, undefined]));
    });
  });

  test('should say the game is too fast, and ask no more, when Lichess does not send one so fast', async () => {
    const asked = lichessGame.answersWith(lichess, 400);
    const {news, passes} = follows();
    await vi.waitFor(() => expect(news).toEqual([{type: 'tooFast'}]));

    await passes(60 * millisecondsInSecond);

    expect(asked).toHaveLength(1);
  });

  test('should say the game is not one of the player’s when neither seat is theirs', async () => {
    const streams = lichessGame.streamsAt(lichess);
    const {news} = follows();

    (await streams.opens(1)).sends({
      ...lichessGame.full(''), white: {id: 'ann', name: 'Ann'}, black: {id: 'sam', name: 'Sam'}
    });

    await vi.waitFor(() => expect(news).toEqual([{type: 'notFound'}]));
  });

  test('should let go of the stream when its game is not one the player can follow', async () => {
    const streams = lichessGame.streamsAt(lichess);
    follows();
    const stream = await streams.opens(1);

    stream.sends({...lichessGame.full(''), variant: {key: 'antichess', name: 'Antichess'}});

    await vi.waitFor(() => expect(stream.isLive()).toBe(false));
  });

  test('should say the game is not standard when it did not start from the usual position', async () => {
    const streams = lichessGame.streamsAt(lichess);
    const {news} = follows();

    (await streams.opens(1)).sends({
      ...lichessGame.full(''),
      variant: {key: 'fromPosition', name: 'From Position'},
      initialFen: '4k3/8/8/8/8/8/8/4K3 w - - 0 1'
    });

    await vi.waitFor(() => expect(news).toEqual([{type: 'notStandard'}]));
  });

  test('should say the game is not standard when it is another kind of chess', async () => {
    const streams = lichessGame.streamsAt(lichess);
    const {news} = follows();

    (await streams.opens(1)).sends({...lichessGame.full(''), variant: {key: 'antichess', name: 'Antichess'}});

    await vi.waitFor(() => expect(news).toEqual([{type: 'notStandard'}]));
  });

  test('should say the game could not be read when Lichess’s answer does not decode', async () => {
    const streams = lichessGame.streamsAt(lichess);
    const {news} = follows();

    (await streams.opens(1)).sends({...lichessGame.full(''), state: 'nothing like a state'});

    await vi.waitFor(() => expect(news).toEqual([{type: 'unreadable'}]));
  });

  test('should say the game could not be read when its first line holds a move no pawn can make', async () => {
    const streams = lichessGame.streamsAt(lichess);
    const {news} = follows();

    (await streams.opens(1)).sends(lichessGame.full('e2e4 e7e8k'));

    await vi.waitFor(() => expect(news).toEqual([{type: 'unreadable'}]));
  });

  test('should keep the last position it read when a later line holds a move it cannot read', async () => {
    const streams = lichessGame.streamsAt(lichess);
    const {news} = follows();
    const stream = await streams.opens(1);
    stream.sends(lichessGame.full('e2e4'));

    stream.sends(lichessGame.state('e2e4 e7e5k'));
    stream.sends(lichessGame.state('e2e4 e7e5'));

    await vi.waitFor(() => expect(news.map(told => told.type === 'position' && told.moves)).toEqual([
      [{from: 'e2', to: 'e4'}],
      [{from: 'e2', to: 'e4'}, {from: 'e7', to: 'e5'}]
    ]));
  });

  test('should open no stream again once nobody follows while it waits to reopen', async () => {
    const streams = lichessGame.streamsAt(lichess);
    const {news, stops, passes} = follows();
    await dropsOnceOpen(streams, news, 1);
    await vi.waitFor(() => expect(newest(news)).toEqual({type: 'fellBehind', why: 'silent'}));

    stops();

    await passes(60 * millisecondsInSecond);
    expect(streams.timesOpened()).toBe(1);
  });

  describe('what is said in it', () => {
    const saysBefore = (...lines: readonly NamedLine[]) => {
      const asked: string[] = [];
      const readsChat: ChatReader = () => {
        asked.push('asked');
        return asyncSuccess(lines);
      };
      return {asked, readsChat};
    };

    const hi = {name: 'iris_mori', text: 'hi'};

    const chatIn = (news: readonly GameNews[]): readonly GameNews[] => news.filter(({type}) => type === 'chat');

    const opensAgainstPerson = async (readsChat: ChatReader, told: GameFields = {}) => {
      const streams = lichessGame.streamsAt(lichess);
      const {news, stops, passes} = follows(undefined, readsChat);
      const stream = await streams.opens(1);
      stream.sends(lichessGame.full('', {opponent: lichessGame.person, ...told}));
      return {news, stops, passes, stream, streams};
    };

    test('should not be told again when Lichess writes a line of its own', async () => {
      const {asked, readsChat} = saysBefore(hi);
      const {news, stream} = await opensAgainstPerson(readsChat);
      await vi.waitFor(() => expect(chatIn(news)).toHaveLength(1));

      stream.sends(lichessGame.declinesDraw('white'));
      stream.sends(lichessGame.state('e2e4'));

      await vi.waitFor(() => expect(news.filter(({type}) => type === 'position')).toHaveLength(2));
      expect(chatIn(news)).toHaveLength(1);
      expect(asked).toHaveLength(1);
    });

    test('should be told from before the game was opened here', async () => {
      const {news} = await opensAgainstPerson(saysBefore(hi, {name: 'ryan_d', text: 'hello'}).readsChat);

      await vi.waitFor(() => expect(chatIn(news)).toEqual([
        {type: 'chat', lines: [chatLines.said('opponent', 'hi'), chatLines.said('player', 'hello')]}
      ]));
    });

    test('should be told as it arrives', async () => {
      const {news, stream} = await opensAgainstPerson(saysBefore().readsChat);
      await vi.waitFor(() => expect(chatIn(news)).toHaveLength(1));

      stream.sends(lichessChat.said('iris_mori', 'hi'));

      await vi.waitFor(() =>
        expect(newest(news)).toMatchObject({type: 'chat', lines: [chatLines.said('opponent', 'hi')]}));
    });

    test('should leave out the line that says a draw was declined, which still ends the offer', async () => {
      const {news, stream} = await opensAgainstPerson(saysBefore().readsChat);
      stream.sends(lichessGame.offersDraw('e2e4', 'white'));

      stream.sends(lichessGame.declinesDraw('black'));
      stream.sends(lichessChat.said('iris_mori', 'not yet'));

      await vi.waitFor(() =>
        expect(newest(news)).toMatchObject({type: 'chat', lines: [chatLines.said('opponent', 'not yet')]}));
      expect(drawOfferers(news)).toEqual([undefined, 'white', undefined]);
    });

    test('should be asked for again when the stream opens again', async () => {
      const {asked, readsChat} = saysBefore(hi);
      const {news, stream, streams, passes} = await opensAgainstPerson(readsChat);
      await vi.waitFor(() => expect(asked).toHaveLength(1));
      stream.breaks();
      await vi.waitFor(() => expect(timesBehind(news)).toBe(1));
      await passes(millisecondsInSecond);

      (await streams.opens(2)).sends(lichessGame.full('', {opponent: lichessGame.person}));

      await vi.waitFor(() => expect(asked).toHaveLength(2));
    });

    test('should be told of a finished game after its stream is let go', async () => {
      const answers: ((lines: readonly NamedLine[]) => void)[] = [];
      const {news} = await opensAgainstPerson(
        () => asyncResult(new Promise<readonly NamedLine[]>(resolve => answers.push(resolve))).or(() => withheld()),
        {status: 'resign', winner: 'black'}
      );
      await vi.waitFor(() => expect(answers).toHaveLength(1));

      answers[0]([hi]);

      await vi.waitFor(() => expect(newest(news)).toEqual({type: 'chat', lines: [chatLines.said('opponent', 'hi')]}));
    });

    test('should not be told once nobody follows', async () => {
      const answers: ((lines: readonly NamedLine[]) => void)[] = [];
      const {news, stops, passes} = await opensAgainstPerson(
        () => asyncResult(new Promise<readonly NamedLine[]>(resolve => answers.push(resolve))).or(() => withheld())
      );
      await vi.waitFor(() => expect(answers).toHaveLength(1));
      stops();

      answers[0]([hi]);

      await passes(millisecondsInSecond);
      expect(chatIn(news)).toEqual([]);
    });

    test('should not be asked for against someone without an account', async () => {
      const {asked, readsChat} = saysBefore();
      const {news, stream} = await opensAgainstPerson(readsChat, {opponent: lichessGame.anonymousOpponent});
      stream.sends(lichessGame.state('e2e4'));

      await vi.waitFor(() => expect(news).toHaveLength(2));

      expect(asked).toEqual([]);
    });

    test('should not be asked for against the computer', async () => {
      const {asked, readsChat} = saysBefore();
      const {news, stream} = await opensAgainstPerson(readsChat, {opponent: {aiLevel: 3}});
      stream.sends(lichessChat.said('lichess', 'Takeback sent'));
      stream.sends(lichessGame.state('e2e4'));

      await vi.waitFor(() => expect(news).toHaveLength(2));

      expect(asked).toEqual([]);
    });
  });

  test('should tell nothing more once nobody follows', async () => {
    const streams = lichessGame.streamsAt(lichess);
    const {news, stops, passes} = follows();
    await streams.opens(1);

    stops();

    await passes(60 * millisecondsInSecond);
    expect(news).toEqual([]);
    expect(streams.timesOpened()).toBe(1);
  });
});
