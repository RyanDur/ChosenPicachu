import {silentLichess} from '../../__test_support/silentLichess';
import {SteppedRequest} from '../../__test_support/steppedLichess';
import {challengeAnswers} from '../challengeAnswers';

const lichess = 'https://lichess.test';

describe('accepting a challenge on Lichess', () => {
  const accepted = async (request: SteppedRequest): Promise<string> => (await challengeAnswers.accept({
    ...request, token: 'lio_madeUp', id: 'aaaaaaaa'
  }).value).either(() => 'accepted', why => why);

  test('should be given up on after ten seconds without an answer', async () => {
    const silence = silentLichess.at(`${lichess}/api/challenge/aaaaaaaa/accept`);

    const why = accepted(silence.request);

    expect(await silence.secondsUntilLetGo()).toBe(10);
    expect(await why).toBe('silent');
  });
});
