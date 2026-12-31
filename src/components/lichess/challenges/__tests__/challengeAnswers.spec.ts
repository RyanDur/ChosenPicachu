import {silentLichess} from '../../__test_support/silentLichess';
import {minuteOfRest, requests} from '../../requestQueue';
import {challengeAnswers} from '../challengeAnswers';

const lichess = 'https://lichess.test';

describe('accepting a challenge on Lichess', () => {
  const accepted = async (): Promise<string> => (await challengeAnswers.accept({
    lichessRequests: requests(minuteOfRest()), lichess, token: 'lio_madeUp', id: 'aaaaaaaa'
  }).value).either(() => 'accepted', why => why);

  test('should be given up on after ten seconds without an answer', async () => {
    const silence = silentLichess.at(`${lichess}/api/challenge/aaaaaaaa/accept`);

    const why = accepted();

    expect(await silence.secondsUntil(why)).toBe(10);
    expect(await why).toBe('silent');
  });
});
