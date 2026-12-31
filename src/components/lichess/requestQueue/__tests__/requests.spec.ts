import {asyncFailure, asyncResult, asyncSuccess, Result} from '@ryandur/sand';
import {timeLengths} from '@components/dates';
import {HTTPError} from '@transport';
import {steppedLichess} from '../../__test_support/steppedLichess';

const {millisecondsInMinute} = timeLengths;

const outcomeOf = async (asked: Result.Async<string, HTTPError>): Promise<string> =>
  (await asked.value).either(answer => answer, error => error);

const refusedForBeingTooMany = (): Result.Async<string, HTTPError> => asyncFailure(HTTPError.TOO_MANY_REQUESTS);

describe('the requests made of Lichess', () => {
  test('should wait for the one before to be answered', async () => {
    const {lichessRequests} = steppedLichess().request;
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
    const {lichessRequests} = steppedLichess().request;
    lichessRequests.ask(() => asyncFailure<HTTPError, string>(HTTPError.NETWORK_ERROR));

    expect(await outcomeOf(lichessRequests.ask(() => asyncSuccess('answered')))).toBe('answered');
  });

  test('should be answered at once, and not sent, for the minute after Lichess says there are too many', async () => {
    const {lichessRequests} = steppedLichess().request;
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
    const {request: {lichessRequests}, passes} = steppedLichess();
    const outcome = (): Promise<string> => outcomeOf(lichessRequests.ask(() => asyncSuccess('answered')));
    await lichessRequests.ask(refusedForBeingTooMany).value;

    await passes(millisecondsInMinute - 1);

    expect(await outcome()).toBe(HTTPError.TOO_MANY_REQUESTS);
    await passes(1);
    expect(await outcome()).toBe('answered');
  });
});

describe('a request made of Lichess without resting', () => {
  test('should leave the others to be sent when Lichess says there are too many', async () => {
    const {lichessRequests} = steppedLichess().request;
    await lichessRequests.askWithoutResting(refusedForBeingTooMany).value;

    expect(await outcomeOf(lichessRequests.ask(() => asyncSuccess('answered')))).toBe('answered');
  });

  test('should not be sent while the others rest', async () => {
    const {lichessRequests} = steppedLichess().request;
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

describe('a request that cuts in', () => {
  const hanging = (stopped: AbortSignal): Result.Async<string, HTTPError> =>
    asyncResult<string, HTTPError>(new Promise((_, reject) => stopped.addEventListener('abort', () => reject(new Error()))))
      .or(() => asyncFailure(HTTPError.NETWORK_ERROR));

  const answersSecondTime = (sent: string[]) => (stopped: AbortSignal): Result.Async<string, HTTPError> => {
    const isFirst = !sent.includes('chat');
    sent.push('chat');
    return isFirst ? hanging(stopped) : asyncSuccess('read');
  };

  const move = (sent: string[]) => (): Result.Async<string, HTTPError> => {
    sent.push('move');
    return asyncSuccess('taken');
  };

  test('should stop one that gives way, which is sent again after it', async () => {
    const {lichessRequests} = steppedLichess().request;
    const sent: string[] = [];
    const chat = lichessRequests.askGivingWay(answersSecondTime(sent));
    await vi.waitFor(() => expect(sent).toEqual(['chat']));

    lichessRequests.cutIn(move(sent));

    expect(await outcomeOf(chat)).toBe('read');
    expect(sent).toEqual(['chat', 'move', 'chat']);
  });

  test('should go before one that gives way and has not been sent', async () => {
    const {lichessRequests} = steppedLichess().request;
    const sent: string[] = [];
    const answers: ((answer: string) => void)[] = [];
    lichessRequests.ask(() => asyncResult<string, HTTPError>(new Promise(resolve => answers.push(resolve))));
    const chat = lichessRequests.askGivingWay(() => {
      sent.push('chat');
      return asyncSuccess('read');
    });
    await vi.waitFor(() => expect(answers).toHaveLength(1));

    lichessRequests.cutIn(move(sent));
    answers.forEach(answer => answer('answered'));

    expect(await outcomeOf(chat)).toBe('read');
    expect(sent).toEqual(['move', 'chat']);
  });

  test('should wait for one that does not give way', async () => {
    const {lichessRequests} = steppedLichess().request;
    const sent: string[] = [];
    const answers: ((answer: string) => void)[] = [];
    lichessRequests.ask(() => asyncResult<string, HTTPError>(new Promise(resolve => answers.push(answer => {
      sent.push('answered');
      resolve(answer);
    }))));
    const moved = lichessRequests.cutIn(move(sent));
    await vi.waitFor(() => expect(answers).toHaveLength(1));

    answers.forEach(answer => answer('answered'));

    await moved.value;
    expect(sent).toEqual(['answered', 'move']);
  });

  test('should leave one that gives way to fail once when nothing cut in', async () => {
    const {lichessRequests} = steppedLichess().request;
    const sent: string[] = [];

    const chat = lichessRequests.askGivingWay(() => {
      sent.push('chat');
      return asyncFailure<HTTPError, string>(HTTPError.NETWORK_ERROR);
    });

    expect(await outcomeOf(chat)).toBe(HTTPError.NETWORK_ERROR);
    expect(sent).toEqual(['chat']);
  });
});
