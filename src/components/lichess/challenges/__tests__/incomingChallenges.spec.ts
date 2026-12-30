import {http, HttpResponse} from 'msw';
import {millisecondsInSecond} from 'date-fns/constants';
import {heldClock} from '@__test_support/heldClock';
import {server} from '@__test_support/server';
import {sentChallenges} from '../../__test_support';
import {ChallengeListNews, incomingChallenges} from '../incomingChallenges';
import {minuteOfRest} from '../../requestQueue';

const lichess = 'https://lichess.test';

const listens = (otherwise: () => void = () => undefined) => {
  const streams = sentChallenges.streamsAt(lichess);
  otherwise();
  const news: ChallengeListNews[] = [];
  const asked = {lichess, token: 'lio_madeUp', player: 'Ryan_D', rest: minuteOfRest()};
  onTestFinished(incomingChallenges.listen(asked, told => void news.push(told)));
  const told = (count: number): Promise<ChallengeListNews> => vi.waitFor(() => {
    expect(news).toHaveLength(count);
    return news[count - 1];
  });
  return {streams, news, told};
};

const namesIn = (news: ChallengeListNews): unknown =>
  news.type === 'challengesListed' ? news.challenges.map(({challenger}) => challenger) : news;

const arrivedIn = (news: ChallengeListNews): unknown =>
  news.type === 'challengesListed' ? news.arrived?.challenger : news;

describe('hearing the challenges sent to the player', () => {
  beforeEach(() => {
    heldClock.hold();
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  test('should tell who challenges the player, the color left to the player, and the clock', async () => {
    const {streams, told} = listens();

    (await streams.opens(1)).sends(sentChallenges.waiting());

    expect(await told(1)).toEqual({type: 'challengesListed', challenges: [{
      id: 'Xe0KZgVJ', challenger: 'marco_egret', color: 'black', isRated: false,
      clock: {type: 'wholeGame', amount: 10, unit: 'minutes', secondsAdded: 5}
    }]});
    expect(streams.tokens).toEqual(['Bearer lio_madeUp']);
  });

  const clockToldOf = async (timeControl: Record<string, unknown>): Promise<unknown> => {
    const {streams, told} = listens();
    (await streams.opens(1)).sends(sentChallenges.waiting({timeControl}));
    const news = await told(1);
    return news.type === 'challengesListed' && news.challenges[0].clock;
  };

  test('should tell the days for each move', async () => {
    expect(await clockToldOf({type: 'correspondence', daysPerTurn: 2})).toEqual({type: 'eachMove', days: 2});
  });

  test('should tell no clock for a game without one', async () => {
    expect(await clockToldOf({type: 'unlimited'})).toBeUndefined();
  });

  const unplayableReasonOf = async (sent: Parameters<typeof sentChallenges.waiting>[0]): Promise<unknown> => {
    const {streams, told} = listens();
    (await streams.opens(1)).sends(sentChallenges.waiting(sent));
    const news = await told(1);
    return news.type === 'challengesListed' && news.challenges[0].unplayableReason;
  };

  test('should tell that bullet is too fast for this site', async () => {
    expect(await unplayableReasonOf({speed: 'bullet'})).toBe('tooFast');
  });

  test('should tell that blitz is not', async () => {
    expect(await unplayableReasonOf({speed: 'blitz'})).toBeUndefined();
  });

  test('should tell a game that is not standard chess, however fast', async () => {
    expect(await unplayableReasonOf({variant: 'chess960', speed: 'bullet'})).toBe('notStandard');
  });

  test('should pass over a challenge the player sent', async () => {
    const {streams, told} = listens();
    const stream = await streams.opens(1);

    stream.sends(sentChallenges.arriving({id: 'aaaaaaaa', from: 'Ryan_D', to: 'iris_mori'}));
    stream.sends(sentChallenges.arriving());

    expect(namesIn(await told(1))).toEqual(['marco_egret']);
  });

  const twoWaiting = async () => {
    const heard = listens();
    const stream = await heard.streams.opens(1);
    stream.sends(sentChallenges.waiting());
    stream.sends(sentChallenges.waiting({id: 'bbbbbbbb', from: 'iris_mori'}));
    stream.staysOpen();
    expect(namesIn(await heard.told(3))).toEqual(['marco_egret', 'iris_mori']);
    return {...heard, stream};
  };

  test('should let go of a challenge the other player cancels', async () => {
    const {stream, told} = await twoWaiting();

    stream.sends(sentChallenges.canceled());

    expect(namesIn(await told(4))).toEqual(['iris_mori']);
  });

  test('should let go of a challenge the player declines somewhere else', async () => {
    const {stream, told} = await twoWaiting();

    stream.sends(sentChallenges.declined());

    expect(namesIn(await told(4))).toEqual(['iris_mori']);
  });

  test('should let go of a challenge whose game starts, and of no other', async () => {
    const {stream, told} = await twoWaiting();

    stream.sends(sentChallenges.gameStarts('cccccccc'));
    stream.sends(sentChallenges.gameStarts('Xe0KZgVJ'));

    const news = await told(4);
    expect(namesIn(news)).toEqual(['iris_mori']);
    expect(news).toHaveProperty('started', 'Xe0KZgVJ');
  });

  test('should tell which challenge arrives, and none that was waiting already', async () => {
    const {stream, news, told} = await twoWaiting();

    stream.sends(sentChallenges.arriving({id: 'cccccccc', from: 'Grace'}));

    expect(arrivedIn(await told(4))).toBe('Grace');
    expect(news.slice(0, 3).map(arrivedIn)).toEqual([undefined, undefined, undefined]);
  });

  test('should tell a challenge that arrives before Lichess has said the list is whole', async () => {
    const {streams, told} = listens();

    (await streams.opens(1)).sends(sentChallenges.arriving());

    expect(arrivedIn(await told(1))).toBe('marco_egret');
  });

  const openedAgain = async () => {
    const heard = await twoWaiting();
    heard.stream.closes();
    expect(await heard.told(4)).toEqual({type: 'fellBehind', why: 'silent'});
    await vi.advanceTimersByTimeAsync(millisecondsInSecond);
    return {...heard, again: await heard.streams.opens(2)};
  };

  test('should keep a challenge Lichess sends again, and not tell it as arriving', async () => {
    const {again, told} = await openedAgain();

    again.sends(sentChallenges.waiting());

    const news = await told(5);
    expect(namesIn(news)).toEqual(['marco_egret', 'iris_mori']);
    expect(arrivedIn(news)).toBeUndefined();
  });

  test('should let go of a challenge Lichess no longer sends, once the list is whole', async () => {
    const {again, told} = await openedAgain();

    again.sends(sentChallenges.waiting({id: 'bbbbbbbb', from: 'iris_mori'}));
    again.staysOpen();

    expect(namesIn(await told(6))).toEqual(['iris_mori']);
  });

  test('should tell as arriving a challenge that came while the stream was down', async () => {
    const {again, told} = await openedAgain();

    again.sends(sentChallenges.waiting({id: 'cccccccc', from: 'Grace'}));

    expect(arrivedIn(await told(5))).toBe('Grace');
  });

  test('should say the sign-in has ended when Lichess no longer takes the token', async () => {
    const {told} = listens(() =>
      server.use(http.get(`${lichess}/api/stream/event`, () => new HttpResponse(null, {status: 401}))));

    expect(await told(1)).toEqual({type: 'signInEnded'});
  });
});
