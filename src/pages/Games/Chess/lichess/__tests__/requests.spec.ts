import {asyncFailure, asyncResult, asyncSuccess, Result} from '@ryandur/sand';
import {HTTPError} from '@transport';
import {heldClock} from '@__test_support/heldClock';
import {minuteOfRest} from '../minuteOfRest';
import {requests} from '../requests';

const aMinute = 60_000;

const outcomeOf = async (asked: Result.Async<string, HTTPError>): Promise<string> =>
  (await asked.value).either(answer => answer, error => error);

const refusedForBeingTooMany = (): Result.Async<string, HTTPError> => asyncFailure(HTTPError.TOO_MANY_REQUESTS);

describe('the requests made of Lichess', () => {
  afterEach(() => {
    vi.useRealTimers();
  });

  test('should wait for the one before to be answered', async () => {
    const lichessRequests = requests(minuteOfRest());
    const sent: string[] = [];
    const answers: ((answer: string) => void)[] = [];
    lichessRequests.ask(() => {
      sent.push('first');
      return asyncResult<string, HTTPError>(new Promise(resolve => answers.push(resolve)));
    });
    const second = lichessRequests.ask(() => {
      sent.push('second');
      return asyncSuccess<string, HTTPError>('answered');
    });
    await vi.waitFor(() => expect(sent).toEqual(['first']));

    answers.forEach(answer => answer('answered'));

    await second.value;
    expect(sent).toEqual(['first', 'second']);
  });

  test('should go on after one that failed', async () => {
    const lichessRequests = requests(minuteOfRest());
    lichessRequests.ask(() => asyncFailure<HTTPError, string>(HTTPError.NETWORK_ERROR));

    expect(await outcomeOf(lichessRequests.ask(() => asyncSuccess('answered')))).toBe('answered');
  });

  test('should be answered at once, and not sent, for the minute after Lichess says there are too many', async () => {
    heldClock.hold();
    const lichessRequests = requests(minuteOfRest());
    const sent: string[] = [];
    await lichessRequests.ask(refusedForBeingTooMany).value;

    const answer = await outcomeOf(lichessRequests.ask(() => {
      sent.push('sent');
      return asyncSuccess('answered');
    }));

    expect(answer).toBe(HTTPError.TOO_MANY_REQUESTS);
    expect(sent).toEqual([]);
  });

  test('should be sent again once that minute is over', async () => {
    heldClock.hold();
    const lichessRequests = requests(minuteOfRest());
    await lichessRequests.ask(refusedForBeingTooMany).value;

    await heldClock.moves(aMinute);

    expect(await outcomeOf(lichessRequests.ask(() => asyncSuccess('answered')))).toBe('answered');
  });
});

describe('a request made of Lichess without resting', () => {
  test('should leave the others to be sent when Lichess says there are too many', async () => {
    const lichessRequests = requests(minuteOfRest());
    await lichessRequests.askWithoutResting(refusedForBeingTooMany).value;

    expect(await outcomeOf(lichessRequests.ask(() => asyncSuccess('answered')))).toBe('answered');
  });

  test('should not be sent while the others rest', async () => {
    const lichessRequests = requests(minuteOfRest());
    const sent: string[] = [];
    await lichessRequests.ask(refusedForBeingTooMany).value;

    const answer = await outcomeOf(lichessRequests.askWithoutResting(() => {
      sent.push('sent');
      return asyncSuccess('answered');
    }));

    expect(answer).toBe(HTTPError.TOO_MANY_REQUESTS);
    expect(sent).toEqual([]);
  });
});
